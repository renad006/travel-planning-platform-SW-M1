import { applyDecorators } from '@nestjs/common';
import { ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';

// Swagger docs for the errors every moderator route shares (test plan section 5)
export const MyHotelErrors = () =>
    applyDecorators(
        ApiUnauthorizedResponse({ description: 'Not logged in' }),
        ApiForbiddenResponse({ description: 'Not the hotel moderator of this hotel' }),
    );

export const AdminErrors = () =>
    applyDecorators(
        ApiUnauthorizedResponse({ description: 'Not logged in' }),
        ApiForbiddenResponse({ description: 'Admins only' }),
    );
