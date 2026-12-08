import { Body, Controller, Get, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { EmailVerifiedGuard } from '../common/guards/email-verified.guard';
import type { UserDocument } from '../users/schemas/user.schema';
import { CreateHotelBookingDto } from './dto/create-hotel-booking.dto';
import { HotelBookingsService } from './hotel-bookings.service';

@ApiTags('Hotel bookings')
@ApiCookieAuth()
@Controller('hotel-bookings')
export class HotelBookingsController {
  constructor(private readonly bookingsService: HotelBookingsService) {}

  @Post()
  @UseGuards(EmailVerifiedGuard)
  @Roles(Role.USER)
  @ApiOperation({
    summary: 'Hold rooms for 10 minutes as a Pending Payment reservation (HTL-16, HTL-18)',
  })
  @ApiCreatedResponse({ description: 'The Pending Payment reservation with its hold expiry' })
  @ApiBadRequestResponse({
    description: 'Invalid fields, a room listed twice, no adult, or more guests than a room holds',
  })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Not a registered user, or email not verified' })
  @ApiNotFoundResponse({ description: 'Hotel not found, or a room is not in this hotel' })
  @ApiConflictResponse({ description: 'One or more rooms are not available or already reserved for these dates' })
  create(@CurrentUser() user: UserDocument, @Body() dto: CreateHotelBookingDto) {
    return this.bookingsService.create(user.id, dto);
  }

  @Get()
  @Roles(Role.USER)
  @ApiOperation({ summary: 'My reservations: Upcoming, Past and Cancelled (HTL-20)' })
  @ApiOkResponse({ description: 'My reservations grouped as Upcoming, Past and Cancelled' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Registered users only' })
  listMine(@CurrentUser() user: UserDocument) {
    return this.bookingsService.listMine(user.id);
  }

  @Get(':id/refund-preview')
  @Roles(Role.USER)
  @ApiOperation({
    summary: 'See the refund I would get if I cancel this reservation now (HTL-21)',
  })
  @ApiOkResponse({ description: 'Refund percent and amount if cancelled now' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Registered users only' })
  @ApiNotFoundResponse({ description: 'Reservation not found (or not mine)' })
  @ApiConflictResponse({ description: 'Not Confirmed, or the check-in date has passed' })
  refundPreview(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.bookingsService.refundPreview(user.id, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Roles(Role.USER)
  @ApiOperation({
    summary: 'Cancel my whole Confirmed reservation before check-in (HTL-21, PAY-03)',
    description:
      'The rooms are released and Payments is told to refund according to the hotel tiers. ' +
      'Ask for confirmation first, after showing the refund preview.',
  })
  @ApiOkResponse({ description: 'The Cancelled reservation with its refund' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Registered users only' })
  @ApiNotFoundResponse({ description: 'Reservation not found (or not mine)' })
  @ApiConflictResponse({
    description: 'Not Confirmed, the check-in date has passed, or it can no longer be cancelled',
  })
  cancel(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.bookingsService.cancel(user.id, id);
  }

  @Get(':id')
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Details of one of my reservations (HTL-20)' })
  @ApiOkResponse({ description: 'The reservation with its rooms and price' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Registered users only' })
  @ApiNotFoundResponse({ description: 'Reservation not found (or not mine)' })
  findMine(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.bookingsService.findMine(user.id, id);
  }

  // shortcut: test-only helpers so bookings can be confirmed or completed without
  // Stripe in Swagger. Delete both routes (and their service methods) before submission.
  @Post(':id/test-confirm')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'TEST ONLY: confirm a pending reservation as if payment succeeded',
  })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Admins only' })
  @ApiNotFoundResponse({ description: 'Reservation not found' })
  @ApiConflictResponse({ description: 'This reservation is not awaiting payment' })
  testConfirm(@Param('id') id: string) {
    return this.bookingsService.testConfirm(id);
  }

  @Post(':id/test-complete')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'TEST ONLY: mark a confirmed reservation as Completed (for reviews)',
  })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiForbiddenResponse({ description: 'Admins only' })
  @ApiNotFoundResponse({ description: 'Reservation not found' })
  @ApiConflictResponse({ description: 'This reservation is not confirmed' })
  testComplete(@Param('id') id: string) {
    return this.bookingsService.testComplete(id);
  }
}
