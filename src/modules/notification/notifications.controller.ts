import {
  BadRequestException,
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import { NotificationService } from './services/notification.service';
import { NotificationGroup } from './notification.repository';
import { AuthGuard } from '@common';

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationService: NotificationService,
  ) {}

  @Get()
  getNotifications(
    @Req() req: { user: { id: string } },
    @Query('newestPage') newestPage = '1',
    @Query('oldPage') oldPage = '1',
    @Query('limit') limit = '10',
  ) {
    return this.notificationService.getNotifications(
      req.user.id,
      Number(newestPage),
      Number(oldPage),
      Number(limit),
    );
  }

  @Get('unread-count')
  getUnreadCount(@Req() req: { user: { id: string } }) {
    return this.notificationService.getUnreadCount(req.user.id);
  }

  @Patch(':group/read')
  markGroupAsRead(
    @Req() req: { user: { id: string } },
    @Param('group') group: string,
  ) {
    if (group !== 'newest' && group !== 'old') {
      throw new BadRequestException(
        'Group must be newest or old',
      );
    }

    return this.notificationService.markGroupAsRead(
      req.user.id,
      group as NotificationGroup,
    );
  }
}