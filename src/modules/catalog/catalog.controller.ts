import { Controller, Get, Req, SetMetadata, UseGuards } from '@nestjs/common';

import { CatalogService } from './catalog.service';
import {  IS_GUEST_ALLOWED_KEY } from '@common/decorators';
import { AuthGuard } from '@common/guards';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('home')
    @SetMetadata(IS_GUEST_ALLOWED_KEY, true)
  @UseGuards(AuthGuard)
  async getHome(@Req() req: any) {
    console.log({ 11111111111111: req.user });

    return this.catalogService.getHome(req.user);
  }
}
