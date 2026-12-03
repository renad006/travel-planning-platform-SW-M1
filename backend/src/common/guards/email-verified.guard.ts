import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { UserDocument } from '../../users/schemas/user.schema';

// ACC-02: booking is blocked until the email is verified.
// Accounts created before ACC-02 have no emailVerified value and count as verified.
@Injectable()
export class EmailVerifiedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: UserDocument }>();
    if (request.user?.emailVerified === false) {
      throw new ForbiddenException('Verify your email before booking');
    }
    return true;
  }
}