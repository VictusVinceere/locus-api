import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Locus } from './entities/locus.entity';
import { LocusMember } from './entities/locus-member.entity';
import { LocusController } from './locus.controller';
import { LocusService } from './locus.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Locus, LocusMember]), AuthModule],
  controllers: [LocusController],
  providers: [LocusService],
})
export class LocusModule {}
