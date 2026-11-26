import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { Role } from '../common/enums/role.enum';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { UpdateNotificationDto } from './dto/update-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
  ) {}

  async findAll(actor: AuthenticatedUser, isRead?: boolean) {
    const where = actor.role === Role.CUSTOMER
      ? { customerId: actor.customerId ?? -1, ...(isRead === undefined ? {} : { isRead }) }
      : isRead === undefined ? {} : { isRead };
    return this.notifications.find({ where, order: { dateSent: 'DESC' }, take: 50 });
  }

  async markRead(notificationId: number, dto: UpdateNotificationDto, actor: AuthenticatedUser) {
    const notification = await this.notifications.findOne({ where: { notificationId } });
    if (!notification) throw new NotFoundException('Notification not found.');
    if (actor.role === Role.CUSTOMER && notification.customerId !== actor.customerId) {
      throw new ForbiddenException('You may update only your own notifications.');
    }
    notification.isRead = dto.isRead;
    return this.notifications.save(notification);
  }
}
