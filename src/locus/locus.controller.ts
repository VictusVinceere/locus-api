import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LocusService } from './locus.service';
import { LocusQueryDto } from './dto/locus-query.dto';
import { AuthUser } from '../auth/jwt.strategy';

interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

@ApiTags('locus')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class LocusController {
  constructor(private locusService: LocusService) {}

  @Get('locus')
  @ApiOperation({
    summary:
      'List loci. admin sees all columns; normal sees rl-table columns only and cannot use sideload; limited is restricted to a fixed set of region IDs regardless of the regionId param.',
  })
  findAll(@Query() query: LocusQueryDto, @Req() req: AuthenticatedRequest) {
    return this.locusService.findAll(query, req.user);
  }
}
