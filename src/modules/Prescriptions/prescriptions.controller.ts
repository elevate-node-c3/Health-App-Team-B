import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard } from '../../shared/guards/auth.guard'; // ⚠ your Sprint 1 guard
import { PrescriptionsService } from './prescriptions.service';

@UseGuards(AuthGuard)
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptions: PrescriptionsService) {}

  // GET /prescriptions/download?token=...
  @Get('download')
  async download(
    @Req() req: any,
    @Query('token') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!token) throw new BadRequestException('Missing token');
    const file = await this.prescriptions.openForDownload(req.user.id, token);
    res.set({
      'Content-Type': file.contentType,
      'Content-Disposition': `attachment; filename="${file.filename}"`,
      'Content-Length': String(file.size),
      'Cache-Control': 'private, no-store',
    });
    return new StreamableFile(file.stream);
  }
}