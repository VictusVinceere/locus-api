import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LocusService } from './locus.service';
import { LocusQueryDto } from './dto/locus-query.dto';

@UseGuards(JwtAuthGuard)
@Controller()
export class LocusController {
  constructor(private locusService: LocusService) {}

  @Get('locus')
  findAll(@Query() query: LocusQueryDto) {
    return this.locusService.findAll(query);
  }
}
