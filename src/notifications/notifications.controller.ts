import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@Controller('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Roles(Role.CUSTOMER, Role.ADMIN)
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('isRead') isRead?: string) {
    return this.notificationsService.findAll(
      user,
      isRead === undefined ? undefined : isRead === 'true',
    );
  }

  @Patch(':notificationId/read')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  markRead(
    @Param('notificationId', ParseIntPipe) notificationId: number,
    @Body() dto: UpdateNotificationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.notificationsService.markRead(notificationId, dto, user);
  }
}
