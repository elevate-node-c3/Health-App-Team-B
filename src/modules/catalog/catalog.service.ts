import { Injectable } from '@nestjs/common';

import { HomeService } from './home/home.service';

@Injectable()
export class CatalogService {
  constructor(
    private readonly homeService: HomeService,
  ) {}

  async getHome(user: any) {
    return this.homeService.getHome(user);
  }
}