import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { EmailVerifiedGuard } from '../common/guards/email-verified.guard';
import type { UserDocument } from '../users/schemas/user.schema';
import { CancelFlightBookingDto } from './dto/cancel-flight-booking.dto';
import { CreateFlightBookingDto } from './dto/create-flight-booking.dto';
import { ListFlightBookingsDto } from './dto/list-flight-bookings.dto';
import { FlightBookingsService } from './flight-bookings.service';
import { renderETicket } from './flight-bookings.ticket';

/**
 * Flight bookings of the logged-in user (FLT-19 to FLT-26).
 * Every endpoint is for registered users only and only ever touches the caller's own bookings.
 */
@ApiTags('Flight Bookings')
@ApiCookieAuth('access_token')
@Roles(Role.USER)
@Controller('flight-bookings')
export class FlightBookingsController {
  constructor(private readonly service: FlightBookingsService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: 'Booking summary before payment (FLT-19, FLT-21)',
    description:
      'Validates the passengers and baggage and returns the priced booking summary. ' +
      'Nothing is reserved yet: call POST /flight-bookings/hold to hold the seats.',
  })
  @ApiConflictResponse({
    description: 'Flight not bookable or not enough seats',
  })
  quote(@Body() dto: CreateFlightBookingDto) {
    return this.service.quote(dto);
  }

  @Post('hold')
  @UseGuards(EmailVerifiedGuard)
  @ApiOperation({
    summary: 'Hold the seats and proceed to payment (FLT-22)',
    description:
      'Atomically reserves the seats and creates a Pending Payment booking held for 10 minutes. ' +
      'If the payment does not succeed in time the booking becomes Expired and the seats are released. ' +
      'Concurrent requests can never book more seats than available.',
  })
  @ApiConflictResponse({
    description: 'Not enough seats / flight not bookable',
  })
  hold(@CurrentUser() user: UserDocument, @Body() dto: CreateFlightBookingDto) {
    return this.service.hold(String(user._id), dto);
  }

  @Get()
  @ApiOperation({
    summary: 'My flight bookings, grouped Upcoming / Past / Cancelled (FLT-25)',
    description:
      'Use ?group=upcoming|past|cancelled. Paginated (page size 10). Passport numbers are masked in lists.',
  })
  list(
    @CurrentUser() user: UserDocument,
    @Query() query: ListFlightBookingsDto,
  ) {
    return this.service.list(String(user._id), query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Full details of one of my bookings (FLT-25)' })
  @ApiNotFoundResponse({ description: 'Not found, or not your booking' })
  get(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.service.get(String(user._id), id);
  }

  @Get(':id/cancellation-preview')
  @ApiOperation({
    summary: 'Refund I would get if I cancel this booking now (FLT-26)',
    description:
      'Changes nothing. Show it before asking the user to confirm the cancellation (GEN-03). ' +
      'Uses the airline policy saved on the booking and the same refund rule Payments applies.',
  })
  @ApiNotFoundResponse({ description: 'Not found, or not your booking' })
  @ApiConflictResponse({
    description: 'Not Confirmed, already cancelled, or the flight already departed',
  })
  cancellationPreview(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.service.cancellationPreview(String(user._id), id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Cancel my Confirmed booking (FLT-26)',
    description:
      'Allowed any time before departure. The booking becomes Cancelled, its seats return to inventory ' +
      'and Payments is told to refund according to the airline policy (PAY-03). Ask for confirmation first (GEN-03).',
  })
  @ApiConflictResponse({
    description:
      'Not Confirmed, already cancelled, or the flight already departed',
  })
  cancel(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body() dto: CancelFlightBookingDto,
  ) {
    return this.service.cancel(String(user._id), id, dto);
  }

  @Get(':id/e-ticket')
  @ApiOperation({ summary: 'Download the e-ticket as PDF (FLT-23)' })
  @ApiProduces('application/pdf')
  @ApiOkResponse({ description: 'PDF file' })
  @ApiConflictResponse({
    description: 'Only Confirmed bookings have an e-ticket',
  })
  async eTicket(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const { view, airlineByFlight } = await this.service.getETicketData(
      String(user._id),
      id,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="e-ticket-${view.reference}.pdf"`,
    );
    const pdf = renderETicket(view, airlineByFlight);
    pdf.pipe(res);
    pdf.end();
  }
}