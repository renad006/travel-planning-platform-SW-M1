import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import Stripe from 'stripe';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { NotificationsService } from '../notifications/notifications.service';
import { BookingType, PaymentStatus } from './enums/payment.enums';
import {
  PAYABLE_FLIGHT_BOOKINGS,
  PAYABLE_HOTEL_BOOKINGS,
} from './payable-booking.interface';
import type { PayableBookingService } from './payable-booking.interface';
import { PAYABLE_FLIGHT_CHANGES } from '../flight-bookings/changes/payable-change.interface';
import type { PayableFlightChangeService } from '../flight-bookings/changes/payable-change.interface';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import {
  PolicyAcceptance,
  PolicyAcceptanceDocument,
} from './schemas/policy-acceptance.schema';
import {
  ProcessedStripeEvent,
  ProcessedStripeEventDocument,
} from './schemas/processed-stripe-event.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { FlightChangePaymentDto } from './dto/flight-change-payment.dto';
import { RefundsService } from './refunds.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly stripe: Stripe | null;

  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    @InjectModel(PolicyAcceptance.name)
    private readonly policyAcceptanceModel: Model<PolicyAcceptanceDocument>,
    @InjectModel(ProcessedStripeEvent.name)
    private readonly processedEventModel: Model<ProcessedStripeEventDocument>,
    @Inject(PAYABLE_FLIGHT_BOOKINGS)
    private readonly flightBookings: PayableBookingService,
    @Inject(PAYABLE_HOTEL_BOOKINGS)
    private readonly hotelBookings: PayableBookingService,
    @Inject(PAYABLE_FLIGHT_CHANGES)
    private readonly flightChanges: PayableFlightChangeService,
    private readonly config: ConfigService,
    private readonly notifications: NotificationsService,
    private readonly refunds: RefundsService,
  ) {
    const secretKey = this.config.get<string>('stripe.secretKey');
    if (secretKey) {
      this.stripe = new Stripe(secretKey);
    } else {
      this.logger.warn(
        'STRIPE_SECRET_KEY is not set: payment endpoints will fail until it is configured',
      );
      this.stripe = null;
    }
  }

  private requireStripe(): Stripe {
    if (!this.stripe) {
      throw new ServiceUnavailableException(
        'Stripe is not configured on this server',
      );
    }
    return this.stripe;
  }

  private bookingServiceFor(type: BookingType): PayableBookingService {
    return type === BookingType.FLIGHT
      ? this.flightBookings
      : this.hotelBookings;
  }

  // PAY-02: record that the user has seen and accepted the booking's policies
  async acceptPolicies(
    userId: string,
    bookingType: BookingType,
    bookingId: string,
  ) {
    const bookingService = this.bookingServiceFor(bookingType);
    const booking = await bookingService.findPayable(bookingId);

    if (booking.ownerId !== userId) {
      throw new NotFoundException('Booking not found');
    }
    if (booking.policiesAcceptedAt) {
      throw new ConflictException(
        'Policies already accepted for this booking',
      );
    }

    const acceptedAt = new Date();

    try {
      await this.policyAcceptanceModel.create({
        bookingType,
        bookingId,
        userId,
        acceptedAt,
        policySnapshot: booking.policySnapshot,
      });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        throw new ConflictException(
          'Policies already accepted for this booking',
        );
      }
      throw err;
    }

    await bookingService.markPoliciesAccepted(bookingId, acceptedAt);

    return { bookingType, bookingId, acceptedAt };
  }

    // PAY-01: create a PaymentIntent for a Pending Payment booking
  // Payments being created right now, so two simultaneous requests for one booking share one payment.
  // shortcut: in memory, so it covers one backend process; use a unique index on open payments if the backend is ever scaled out.
  private readonly creating = new Map<string, Promise<{ paymentId: string; clientSecret: string | null }>>();

  async createPayment(userId: string, dto: CreatePaymentDto) {
    const key = `${userId}-${dto.bookingType}-${dto.bookingId}`;
    const running = this.creating.get(key);
    if (running) return running;
    const created = this.createPaymentOnce(userId, dto).finally(() => this.creating.delete(key));
    this.creating.set(key, created);
    return created;
  }

  private async createPaymentOnce(userId: string, dto: CreatePaymentDto) {
    const stripe = this.requireStripe();
    const bookingService = this.bookingServiceFor(dto.bookingType);
    const booking = await bookingService.findPayable(dto.bookingId);

    if (booking.ownerId !== userId) {
      throw new NotFoundException('Booking not found');
    }
    this.assertPayable(booking.status, booking.holdExpiresAt);
    if (!booking.policiesAcceptedAt) {
      throw new ConflictException(
        'Policies must be accepted before paying (PAY-02)',
      );
    }

    // Calling this twice for the same booking must not create a second payment:
    // reuse the open PaymentIntent (the user may have reloaded the checkout page).
    const existing = await this.paymentModel
      .findOne({
        bookingType: dto.bookingType,
        bookingId: dto.bookingId,
        status: PaymentStatus.PENDING,
        changeId: { $exists: false },
      })
      .sort({ createdAt: -1 })
      .exec();

    if (existing) {
      let existingIntent: Stripe.PaymentIntent | null = null;
      try {
        existingIntent = await stripe.paymentIntents.retrieve(
          existing.stripePaymentIntentId,
        );
      } catch {
        existingIntent = null;
      }

      if (existingIntent?.status === 'succeeded') {
        // already paid at Stripe: never charge twice, wait for the webhook to confirm
        throw new ConflictException(
          'This booking has already been paid and is awaiting confirmation',
        );
      }
      if (
        existingIntent &&
        existingIntent.status !== 'canceled' &&
        existingIntent.client_secret
      ) {
        return {
          paymentId: existing.id,
          clientSecret: existingIntent.client_secret,
        };
      }
    }

    const currency = this.config.get<string>('defaultCurrency') ?? 'USD';

    const intent = await stripe.paymentIntents.create(
      {
        amount: Math.round(booking.amount * 100),
        currency: currency.toLowerCase(),
        allowed_payment_method_types: ['card'], // card payments only
        metadata: { bookingType: dto.bookingType, bookingId: dto.bookingId },
      },
      {
        idempotencyKey: `payment-${dto.bookingType}-${dto.bookingId}-${Date.now()}`,
      },
    );

    const payment = await this.paymentModel.create({
      bookingType: dto.bookingType,
      bookingId: dto.bookingId,
      userId,
      providerId: booking.providerId,
      stripePaymentIntentId: intent.id,
      amount: booking.amount,
      currency,
      status: PaymentStatus.PENDING,
    });

    return { paymentId: payment.id, clientSecret: intent.client_secret };
  }
  // FLT-27 / PAY-01: create a PaymentIntent for the price difference of a pending flight change
  async createFlightChangePayment(userId: string, dto: FlightChangePaymentDto) {
    const stripe = this.requireStripe();
    const change = await this.flightChanges.findPayableChange(
      dto.bookingId,
      dto.changeId,
    );

    if (change.ownerId !== userId) {
      throw new NotFoundException('Booking not found');
    }
    // no assertPayable / no policiesAcceptedAt check: policies were already accepted on the
    // original booking and the booking stays Confirmed throughout a change

    const currency = this.config.get<string>('defaultCurrency') ?? 'USD';

    const intent = await stripe.paymentIntents.create(
      {
        amount: Math.round(change.amount * 100),
        currency: currency.toLowerCase(),
        allowed_payment_method_types: ['card'], // card payments only
        metadata: {
          bookingType: BookingType.FLIGHT,
          bookingId: dto.bookingId,
          changeId: dto.changeId,
        },
      },
      {
        idempotencyKey: `payment-flight-change-${dto.bookingId}-${dto.changeId}`,
      },
    );

    const payment = await this.paymentModel.create({
      bookingType: BookingType.FLIGHT,
      bookingId: dto.bookingId,
      userId,
      providerId: change.providerId,
      stripePaymentIntentId: intent.id,
      amount: change.amount,
      currency,
      changeId: dto.changeId,
      status: PaymentStatus.PENDING,
    });

    return { paymentId: payment.id, clientSecret: intent.client_secret };
  }

  // PAY-01: retry with a new PaymentIntent before the hold expires
  async retryPayment(userId: string, paymentId: string) {
    const stripe = this.requireStripe();
    const payment = await this.paymentModel.findById(paymentId).exec();
    if (!payment || payment.userId.toString() !== userId) {
      throw new NotFoundException('Payment not found');
    }

    let amount: number;
    let providerId: string;

    if (payment.changeId) {
      // FLT-27: this payment was for a flight-change price difference
      const change = await this.flightChanges.findPayableChange(
        payment.bookingId.toString(),
        payment.changeId.toString(),
      );
      amount = change.amount;
      providerId = change.providerId;
    } else {
      const bookingService = this.bookingServiceFor(payment.bookingType);
      const booking = await bookingService.findPayable(
        payment.bookingId.toString(),
      );
      this.assertPayable(booking.status, booking.holdExpiresAt);
      amount = booking.amount;
      providerId = booking.providerId;
    }

    if (payment.status === PaymentStatus.PENDING) {
      try {
        await stripe.paymentIntents.cancel(payment.stripePaymentIntentId);
      } catch (err) {
        this.logger.warn(
          `Could not cancel previous PaymentIntent for payment ${payment.id}`,
        );
      }
    }
    payment.status = PaymentStatus.CANCELLED;
    await payment.save();

    const intent = await stripe.paymentIntents.create(
      {
        amount: Math.round(amount * 100),
        currency: payment.currency.toLowerCase(),
        allowed_payment_method_types: ['card'], // card payments only
        metadata: {
          bookingType: payment.bookingType,
          bookingId: payment.bookingId.toString(),
          ...(payment.changeId ? { changeId: payment.changeId.toString() } : {}),
        },
      },
      {
        idempotencyKey: payment.changeId
          ? `payment-retry-flight-change-${payment.bookingId}-${payment.changeId}-${Date.now()}`
          : `payment-retry-${payment.bookingType}-${payment.bookingId}-${Date.now()}`,
      },
    );

    const newPayment = await this.paymentModel.create({
      bookingType: payment.bookingType,
      bookingId: payment.bookingId,
      userId,
      providerId,
      stripePaymentIntentId: intent.id,
      amount,
      currency: payment.currency,
      changeId: payment.changeId,
      status: PaymentStatus.PENDING,
    });

    return { paymentId: newPayment.id, clientSecret: intent.client_secret };
  }

  // PAY-01: fetch a payment (owner only — admin access is checked in the controller)
  async getPayment(userId: string, paymentId: string, isAdmin = false) {
    const payment = await this.paymentModel.findById(paymentId).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (!isAdmin && payment.userId.toString() !== userId) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  // PAY-01: Stripe webhook handler — verifies signature, dedupes by event id, updates payment + booking
  async handleWebhook(rawBody: Buffer, signature: string) {
    const stripe = this.requireStripe();
    const webhookSecret = this.config.get<string>('stripe.webhookSecret');
    if (!webhookSecret) {
      throw new ServiceUnavailableException(
        'Stripe webhook secret is not configured',
      );
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err) {
      throw new BadRequestException('Invalid Stripe webhook signature');
    }

    try {
      await this.processedEventModel.create({ stripeEventId: event.id });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        // already processed — Stripe retried delivery
        return { received: true };
      }
      throw err;
    }

    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.onPaymentSucceeded(
          event.data.object as Stripe.PaymentIntent,
        );
        break;
      case 'payment_intent.payment_failed':
        await this.onPaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.canceled':
        await this.onPaymentCancelled(
          event.data.object as Stripe.PaymentIntent,
        );
        break;
      default:
        this.logger.log(`Unhandled Stripe event type: ${event.type}`);
    }

    return { received: true };
  }

  private assertPayable(status: BookingStatus, holdExpiresAt?: Date | null) {
    if (status !== BookingStatus.PENDING_PAYMENT) {
      throw new ConflictException(
        'Booking is not awaiting payment',
      );
    }
    if (holdExpiresAt && holdExpiresAt.getTime() < Date.now()) {
      throw new ConflictException('Booking hold has expired');
    }
  }

  private async onPaymentSucceeded(intent: Stripe.PaymentIntent) {
    const payment = await this.paymentModel
      .findOne({ stripePaymentIntentId: intent.id })
      .exec();
    if (!payment || payment.status === PaymentStatus.SUCCEEDED) return;

    payment.status = PaymentStatus.SUCCEEDED;
    await payment.save();

    if (payment.changeId) {
      // FLT-27: this payment was for a flight-change price difference
      const applied = await this.flightChanges.confirmChangeAfterPayment(
        payment.bookingId.toString(),
        payment.changeId.toString(),
        payment.id,
      );
      if (!applied) {
        await this.refunds.refundEntirePayment(
          payment,
          BookingType.FLIGHT,
          payment.bookingId.toString(),
          'Flight change could not be applied',
        );
      }
      return;
    }

    const bookingService = this.bookingServiceFor(payment.bookingType);
    const confirmed = await bookingService.confirmAfterPayment(
      payment.bookingId.toString(),
      payment.id,
    );
    if (!confirmed) {
      // the interface contract says to refund 100% when confirmation no longer applies
      // (expired hold, already cancelled, etc.) — previously this return value was ignored
      await this.refunds.refundEntirePayment(
        payment,
        payment.bookingType,
        payment.bookingId.toString(),
        'Booking could no longer be confirmed',
      );
      return;
    }

    await this.notifications.notify({
      userId: payment.userId.toString(),
      type: 'PAYMENT_SUCCEEDED',
      title: 'Payment successful',
      message: `Your payment of ${payment.amount} ${payment.currency} was successful.`,
      related: { type: `${payment.bookingType}-booking`, id: payment.bookingId.toString() },
    });
  }

  private async onPaymentFailed(intent: Stripe.PaymentIntent) {
    const payment = await this.paymentModel
      .findOne({ stripePaymentIntentId: intent.id })
      .exec();
    if (!payment || payment.status !== PaymentStatus.PENDING) return;

    payment.status = PaymentStatus.FAILED;
    await payment.save();

    await this.notifications.notify({
      userId: payment.userId.toString(),
      type: 'PAYMENT_FAILED',
      title: 'Payment failed',
      message: `Your payment of ${payment.amount} ${payment.currency} failed. You can retry it.`,
      related: { type: `${payment.bookingType}-booking`, id: payment.bookingId.toString() },
    });
  }

  private async onPaymentCancelled(intent: Stripe.PaymentIntent) {
    const payment = await this.paymentModel
      .findOne({ stripePaymentIntentId: intent.id })
      .exec();
    if (!payment || payment.status !== PaymentStatus.PENDING) return;

    payment.status = PaymentStatus.CANCELLED;
    await payment.save();
  }
}