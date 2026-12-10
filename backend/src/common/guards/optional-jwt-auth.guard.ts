import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { UserDocument } from '../../users/schemas/user.schema';

/**
 * Reads the login cookie when there is one and never rejects the request.
 * Guests, expired logins and suspended or deactivated users simply get no user (null).
 * Use together with @Public() on routes that behave differently for admins and authors.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = UserDocument | null>(_err: unknown, user: TUser | false): TUser {
    return (user || null) as TUser;
  }
}