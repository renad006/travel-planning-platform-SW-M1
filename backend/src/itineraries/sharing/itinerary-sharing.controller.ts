import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import type { UserDocument } from '../../users/schemas/user.schema';
import { SearchSharedItinerariesDto } from './dto/search-shared-itineraries.dto';
import { SetVisibilityDto } from './dto/set-visibility.dto';
import { ItinerarySharingService } from './itinerary-sharing.service';

/** Member 3: sharing of itineraries (ITN-20 visibility; search, view and clone follow in ITN-21). */
@ApiTags('Itinerary sharing')
@Controller()
export class ItinerarySharingController {
  constructor(private readonly service: ItinerarySharingService) {}

  // The shared (public) itineraries live under /shared-itineraries, so they can never clash
  // with Member 6's GET /itineraries/:id.
  @Public()
  @Get('shared-itineraries')
  @ApiOperation({
    summary: 'ITN-21: search public itineraries by keyword, country, city and duration (guests allowed)',
  })
  @ApiOkResponse({ description: 'A page of public itineraries, newest changes first' })
  @ApiBadRequestResponse({ description: 'Invalid filter, or minDays is greater than maxDays' })
  search(@Query() query: SearchSharedItinerariesDto) {
    return this.service.search(query);
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiCookieAuth('access_token')
  @Get('shared-itineraries/:id')
  @ApiOperation({
    summary:
      'ITN-21 / GEN-10: view a public itinerary read-only: author, days, activities and budget (guests allowed). A hidden itinerary is visible only to its author and admins.',
  })
  @ApiOkResponse({ description: 'The public itinerary' })
  @ApiNotFoundResponse({ description: 'Not found, private, or hidden (unless you are its author or an admin)' })
  view(@Param('id') id: string, @CurrentUser() viewer?: UserDocument | null) {
    return this.service.viewPublic(id, viewer);
  }

  @Post('shared-itineraries/:id/clone')
  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'ITN-21: copy a public itinerary into my own itineraries as a private, independent copy that credits its author',
  })
  @ApiCreatedResponse({ description: 'The new private itinerary' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiNotFoundResponse({ description: 'Not found, private, or hidden' })
  clone(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.service.clone(user._id.toString(), id);
  }

  @Patch('itineraries/:id/visibility')
  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'ITN-20: set my itinerary to Public or Private (Private removes it from shared search at once)',
  })
  @ApiOkResponse({ description: 'Visibility updated' })
  @ApiBadRequestResponse({ description: 'visibility is missing or not public/private' })
  @ApiUnauthorizedResponse({ description: 'Not logged in' })
  @ApiNotFoundResponse({ description: 'Itinerary not found, or it is not yours' })
  setVisibility(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body() dto: SetVisibilityDto,
  ) {
    return this.service.setVisibility(user._id.toString(), id, dto.visibility);
  }
}