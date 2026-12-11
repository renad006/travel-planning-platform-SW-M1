import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationsService } from '../notifications/notifications.service';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { Model, Types } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { ProviderType } from '../common/enums/provider-type.enum';
import { Role } from '../common/enums/role.enum';
import { Airline, AirlineDocument } from '../flights/schemas/airline.schema';
import { Hotel, HotelDocument } from '../hotels/schemas/hotel.schema';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { CreateModeratorDto } from './dto/create-moderator.dto';
import { ListAuditLogsDto } from '../audit/dto/list-audit-logs.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
    @InjectModel(Airline.name)
    private readonly airlineModel: Model<AirlineDocument>,
    @InjectModel(Hotel.name)
    private readonly hotelModel: Model<HotelDocument>,
  ) {}

  // ACC-13: admin creates a moderator linked to exactly one provider
  async createModerator(dto: CreateModeratorDto, admin: UserDocument) {
    const isAirline = dto.role === Role.AIRLINE_MODERATOR;
    const providerType = isAirline ? ProviderType.AIRLINE : ProviderType.HOTEL;

    const providerExists = isAirline
      ? await this.airlineModel.exists({ _id: dto.providerId })
      : await this.hotelModel.exists({ _id: dto.providerId });
    if (!providerExists) {
      throw new NotFoundException(`No ${providerType} found with this id`);
    }

    if (await this.usersService.findByEmail(dto.email)) {
      throw new ConflictException('Email is already registered');
    }

    const temporaryPassword = this.generateTemporaryPassword();
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: await bcrypt.hash(temporaryPassword, 10),
      role: dto.role,
      mustChangePassword: true,
      assignedProviderType: providerType,
      assignedProviderId: new Types.ObjectId(dto.providerId),
    });

    await this.auditService.log({
      actor: { id: admin.id, role: admin.role },
      action: 'MODERATOR_CREATED',
      targetType: 'user',
      targetId: user.id,
      metadata: {
        role: dto.role,
        providerType,
        providerId: dto.providerId,
      },
    });

    // GEN-01-B: email the new moderator their invite. The temporary password is
    // only in the email text; the stored notification never keeps it.
    await this.notificationsService.notify({
      userId: user.id,
      type: 'MODERATOR_INVITED',
      title: 'Your moderator account was created',
      message: `You've been added as a ${providerType} moderator for this provider. Log in with ${dto.email} and the temporary password your administrator gave you, then change it immediately.`,
      emailText: `You've been added as a ${providerType} moderator for this provider. Log in with ${dto.email} and the temporary password ${temporaryPassword}, then change it immediately.`,
      related: { type: providerType, id: dto.providerId },
    });

    // The temporary password is returned once and never stored in plain text.
    return { user: user.toJSON(), temporaryPassword };
  }

    // ACC-07a: admin-initiated password reset. The user must change it at next login.
  async resetUserPassword(userId: string, admin: UserDocument) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('User not found');
    }
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const temporaryPassword = this.generateTemporaryPassword();
    await this.usersService.updateById(userId, {
      password: await bcrypt.hash(temporaryPassword, 10),
      mustChangePassword: true,
    });

    await this.auditService.log({
      actor: { id: admin.id, role: admin.role },
      action: 'PASSWORD_RESET_BY_ADMIN',
      targetType: 'user',
      targetId: userId,
      metadata: {},
    });

    await this.notificationsService.notify({
      userId,
      type: 'PASSWORD_RESET',
      title: 'Your password was reset',
      message:
        'An administrator reset your password. Log in with the temporary password you were given and change it immediately.',
      related: { type: 'user', id: userId },
    });

    // Returned once so the admin can hand it over. Never stored in plain text or logged.
    return { userId, temporaryPassword };
  }

    // ACC-13 / ACC-15: paginated hotel list for the admin dashboard
  async listHotels(query: PaginationQueryDto) {
    const { page, limit, sortBy, sortOrder } = query;
    const sortable = ['name', 'createdAt', 'isActive'];
    const field = sortBy && sortable.includes(sortBy) ? sortBy : 'createdAt';
    const sort: Record<string, 1 | -1> = { [field]: sortOrder === 'asc' ? 1 : -1 };

    const [items, total] = await Promise.all([
      this.hotelModel
        .find()
        .select('name cityId countryCode isActive createdAt')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.hotelModel.countDocuments(),
    ]);
    return { items, total, page, limit };
  }

  // ACC-15 (extra endpoint): paginated list of ALL airlines, including
  // deactivated ones, so the admin can find and reactivate them.
  async listAirlines(query: PaginationQueryDto) {
    const { page, limit, sortBy, sortOrder } = query;
    const sortable = ['name', 'iataCode', 'createdAt', 'isActive'];
    const field = sortBy && sortable.includes(sortBy) ? sortBy : 'createdAt';
    const sort: Record<string, 1 | -1> = { [field]: sortOrder === 'asc' ? 1 : -1 };

    const [items, total] = await Promise.all([
      this.airlineModel
        .find()
        .select('name iataCode isActive logoUrl createdAt')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.airlineModel.countDocuments(),
    ]);
    return { items, total, page, limit };
  }

  // GEN-07: admin audit log query
  listAuditLogs(query: ListAuditLogsDto) {
    return this.auditService.findAll(query);
  }

  // 12 characters, always at least one letter and one digit (password rules)
  private generateTemporaryPassword(): string {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
    const digits = '23456789';
    const all = letters + digits;
    const pick = (set: string) => set[randomInt(set.length)];

    const chars = [pick(letters), pick(digits)];
    while (chars.length < 12) {
      chars.push(pick(all));
    }
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }
}