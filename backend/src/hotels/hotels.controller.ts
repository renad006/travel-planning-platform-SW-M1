import { Body, Controller, NotFoundException, Param, Patch, Post, Put, Delete, Get, Query, HttpCode, HttpStatus, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiBadRequestResponse,
    ApiBody,
    ApiConflictResponse,
    ApiConsumes,
    ApiCookieAuth,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiPayloadTooLargeResponse,
    ApiTags,
} from '@nestjs/swagger';
import { AdminErrors, MyHotelErrors } from './hotel-api-errors';
import { hotelPhotoUploadOptions } from './hotel-photo-upload';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { HotelsService } from './hotels.service';
import { ProviderScope } from '../common/decorators/provider-scope.decorator';
import { ProviderType } from '../common/enums/provider-type.enum';
import { UpdateHotelDto } from './dto/update-hotel.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomStatusQueryDto } from './dto/room-status-query.dto';
import { SearchHotelsQueryDto } from './dto/search-hotels-query.dto';
import { RoomsAvailableQueryDto } from './dto/rooms-available-query.dto';
import { HotelDetailsQueryDto } from './dto/hotel-details-query.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { Public } from '../common/decorators/public.decorator';
import { UpdatePoliciesDto } from './dto/update-policies.dto';
import { ParseObjectIdPipe } from './parse-object-id.pipe';

@ApiTags('Hotels')
@ApiCookieAuth()
@Controller('hotels')
export class HotelsController {
    constructor(private readonly hotelsService: HotelsService) {}

    @Post()
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Create a hotel profile (HTL-01)' })
    @ApiCreatedResponse({ description: 'The new hotel' })
    @ApiBadRequestResponse({ description: 'Invalid fields, unknown cityId or a countryCode that does not match the city' })
    @AdminErrors()
    create(@Body() dto: CreateHotelDto) {
        return this.hotelsService.create(dto);
    }

    @Patch(':id')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Edit my hotel profile (HTL-01)' })
    @ApiOkResponse({ description: 'The updated hotel' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid fields, unknown cityId or a countryCode that does not match the city' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Hotel not found' })
    async update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateHotelDto) {
        const hotel = await this.hotelsService.update(id, dto);
        if (!hotel) {
            throw new NotFoundException('Hotel not found');
        }
        return hotel;
    }

    @Post(':id/rooms')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Add a room to my hotel (HTL-03)' })
    @ApiCreatedResponse({ description: 'The new room' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid fields' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Hotel not found' })
    @ApiConflictResponse({ description: 'A room with this name already exists in this hotel' })
    createRoom(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: CreateRoomDto) {
        return this.hotelsService.createRoom(id, dto);
    }

    @Get(':id/rooms')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'List all rooms of my hotel, deactivated ones included (HTL-05, HTL-06)' })
    @ApiOkResponse({ description: 'Paginated rooms' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid page/limit' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Hotel not found' })
    listRooms(@Param('id', ParseObjectIdPipe) id: string, @Query() query: PaginationQueryDto) {
        return this.hotelsService.listRooms(id, query);
    }

    @Get(':id/rooms/:roomId/availability')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'List the bookable date ranges of a room (HTL-04, HTL-05)' })
    @ApiOkResponse({ description: 'Paginated availability ranges' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid page/limit' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    listAvailability(
        @Param('id', ParseObjectIdPipe) id: string,
        @Param('roomId', ParseObjectIdPipe) roomId: string,
        @Query() query: PaginationQueryDto,
    ) {
        return this.hotelsService.listAvailability(id, roomId, query);
    }

    @Post(':id/rooms/:roomId/availability')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Add a bookable date range to a room (HTL-04)' })
    @ApiCreatedResponse({ description: 'The new availability range' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid dates or end date not after start date' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    @ApiConflictResponse({ description: 'This range overlaps an existing availability range' })
    addAvailability(
        @Param('id', ParseObjectIdPipe) id: string,
        @Param('roomId', ParseObjectIdPipe) roomId: string,
        @Body() dto: CreateAvailabilityDto,
    ) {
        return this.hotelsService.addAvailability(id, roomId, dto);
    }

    @Patch(':id/rooms/:roomId')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Edit a room beds, occupancy and price (HTL-05)' })
    @ApiOkResponse({ description: 'The updated room' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid fields' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    updateRoom(
        @Param('id', ParseObjectIdPipe) id: string,
        @Param('roomId', ParseObjectIdPipe) roomId: string,
        @Body() dto: UpdateRoomDto,
    ) {
        return this.hotelsService.updateRoom(id, roomId, dto);
    }

    @Patch(':id/rooms/:roomId/availability/:availabilityId')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Edit a bookable date range of a room (HTL-05)' })
    @ApiOkResponse({ description: 'The updated availability range' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid dates or end date not after start date' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room or availability range not found' })
    @ApiConflictResponse({ description: 'Overlaps another range, or a reservation would fall outside the new range' })
    updateAvailability(
        @Param('id', ParseObjectIdPipe) id: string,
        @Param('roomId', ParseObjectIdPipe) roomId: string,
        @Param('availabilityId', ParseObjectIdPipe) availabilityId: string,
        @Body() dto: CreateAvailabilityDto,
    ) {
        return this.hotelsService.updateAvailability(id, roomId, availabilityId, dto);
    }

    @Post(':id/rooms/:roomId/blocks')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Block a date range for a room (HTL-06)' })
    @ApiCreatedResponse({ description: 'The block' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid dates or end date not after start date' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    @ApiConflictResponse({ description: 'This range overlaps an existing reservation' })
    blockRoom(
        @Param('id', ParseObjectIdPipe) id: string,
        @Param('roomId', ParseObjectIdPipe) roomId: string,
        @Body() dto: CreateAvailabilityDto,
    ) {
        return this.hotelsService.blockRoom(id, roomId, dto);
    }

    @Patch(':id/rooms/:roomId/deactivate')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Deactivate a room (HTL-06)' })
    @ApiOkResponse({ description: 'The deactivated room' })
    @ApiBadRequestResponse({ description: 'Invalid id' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    @ApiConflictResponse({ description: 'This room has current or upcoming reservations' })
    deactivateRoom(@Param('id', ParseObjectIdPipe) id: string, @Param('roomId', ParseObjectIdPipe) roomId: string) {
        return this.hotelsService.deactivateRoom(id, roomId);
    }

    @Delete(':id/rooms/:roomId')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Delete a never-reserved room (HTL-06)' })
    @ApiNoContentResponse({ description: 'Room deleted' })
    @ApiBadRequestResponse({ description: 'Invalid id' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Room not found in this hotel' })
    @ApiConflictResponse({ description: 'This room has been reserved before, deactivate it instead' })
    deleteRoom(@Param('id', ParseObjectIdPipe) id: string, @Param('roomId', ParseObjectIdPipe) roomId: string) {
        return this.hotelsService.deleteRoom(id, roomId);
    }

    @Get('search')
    @Public()
    @ApiOperation({ summary: 'Search hotels with free rooms (HTL-11, HTL-12)' })
    @ApiOkResponse({ description: 'Paginated hotels that fit the stay, guests and rooms, with cheapestPrice' })
    @ApiBadRequestResponse({
        description:
            'No cityId or countryCode, check-in in the past, check-out not after check-in, invalid guests or rooms, or minimum price greater than maximum price',
    })
    search(@Query() query: SearchHotelsQueryDto) {
        return this.hotelsService.search(query);
    }

    @Get(':id/rooms/available')
    @Public()
    @ApiOperation({ summary: 'List free rooms for a stay (HTL-15)' })
    @ApiOkResponse({ description: 'Free rooms with nights and total price' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid dates' })
    @ApiNotFoundResponse({ description: 'Hotel not found or deactivated' })
    availableRooms(
        @Param('id', ParseObjectIdPipe) id: string,
        @Query() query: RoomsAvailableQueryDto,
    ) {
        return this.hotelsService.availableRooms(id, query);
    }

    @Get(':id')
    @Public()
    @ApiOperation({ summary: 'Hotel details, with free rooms if dates are given (HTL-02)' })
    @ApiOkResponse({ description: 'The hotel, with free rooms when checkIn and checkOut are given' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid dates, or only one of checkIn and checkOut' })
    @ApiNotFoundResponse({ description: 'Hotel not found or deactivated' })
    details(@Param('id', ParseObjectIdPipe) id: string, @Query() query: HotelDetailsQueryDto) {
        return this.hotelsService.details(id, query);
    }

    @Get(':id/reservations')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Reservations of my hotel (HTL-22)' })
    @ApiOkResponse({ description: 'Paginated reservations, Expired attempts hidden' })
    @ApiBadRequestResponse({ description: 'Invalid id or invalid page/limit' })
    @MyHotelErrors()
    reservations(@Param('id', ParseObjectIdPipe) id: string, @Query() query: PaginationQueryDto) {
        return this.hotelsService.reservations(id, query);
    }

    @Get(':id/availability')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'View room status for a date range (HTL-08)' })
    @ApiOkResponse({ description: 'Each room with its status (Available, Booked, Blocked) for the range' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid dates or "to" not after "from"' })
    @MyHotelErrors()
    roomStatuses(@Param('id', ParseObjectIdPipe) id: string, @Query() query: RoomStatusQueryDto) {
        return this.hotelsService.roomStatuses(id, query);
    }

    @Put(':id/policies')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Set my hotel cancellation tiers (HTL-10)' })
    @ApiOkResponse({ description: 'The hotel with its new cancellation tiers' })
    @ApiBadRequestResponse({ description: 'Invalid id, invalid tiers or two tiers with the same days-before' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Hotel not found' })
    setPolicies(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdatePoliciesDto) {
        return this.hotelsService.setPolicies(id, dto);
    }

    @Post(':id/photos')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Upload a hotel photo, JPG or PNG, max 5 MB, up to 5 (HTL-01, GEN-08)' })
    @ApiCreatedResponse({ description: 'The hotel with the new photo' })
    @ApiBadRequestResponse({ description: 'No file, or not a JPG/PNG image' })
    @ApiPayloadTooLargeResponse({ description: 'File larger than 5 MB' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Hotel not found' })
    @ApiConflictResponse({ description: 'A hotel can have at most 5 photos' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
    @UseInterceptors(FileInterceptor('file', hotelPhotoUploadOptions))
    uploadPhoto(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
        return this.hotelsService.addPhoto(id, file);
    }

    @Delete(':id/photos/:filename')
    @ProviderScope(ProviderType.HOTEL)
    @ApiOperation({ summary: 'Remove one hotel photo by its file name (HTL-01, GEN-08)' })
    @ApiOkResponse({ description: 'The hotel without the photo' })
    @MyHotelErrors()
    @ApiNotFoundResponse({ description: 'Photo not found for this hotel' })
    removePhoto(@Param('id') id: string, @Param('filename') filename: string) {
        return this.hotelsService.removePhoto(id, filename);
    }
}