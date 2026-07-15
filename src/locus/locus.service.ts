import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Locus } from './entities/locus.entity';
import { LocusQueryDto } from './dto/locus-query.dto';
import { SideloadOption } from './enums/sideload-option.enum';

@Injectable()
export class LocusService {
  constructor(
    @InjectRepository(Locus)
    private locusRepo: Repository<Locus>,
  ) {}

  async findAll(query: LocusQueryDto) {
    const qb = this.locusRepo.createQueryBuilder('locus');
    const wantsMembers = query.sideload === SideloadOption.LOCUS_MEMBERS;
    const needsJoin =
      wantsMembers ||
      query.regionId !== undefined ||
      query.membershipStatus !== undefined;

    if (needsJoin) {
      if (wantsMembers) {
        qb.leftJoinAndSelect('locus.locusMembers', 'members');
      } else {
        qb.leftJoin('locus.locusMembers', 'members');
      }
    }

    if (query.regionId !== undefined || query.membershipStatus !== undefined) {
      qb.leftJoin('locus.locusMembers', 'members');
    }

    if (query.id !== undefined) {
      qb.andWhere('locus.id = :id', { id: query.id });
    }
    if (query.assemblyId !== undefined) {
      qb.andWhere('locus.assemblyId = :assemblyId', {
        assemblyId: query.assemblyId,
      });
    }
    if (query.regionId !== undefined) {
      qb.andWhere('members.regionId = :regionId', { regionId: query.regionId });
    }
    if (query.membershipStatus !== undefined) {
      qb.andWhere('members.membershipStatus = :membershipStatus', {
        membershipStatus: query.membershipStatus,
      });
    }

    if (query.sortBy) {
      qb.orderBy(`locus.${query.sortBy}`, query.sortOrder ?? 'ASC');
    } else {
      qb.orderBy('locus.id', 'ASC');
    }

    const limit = query.limit ?? 1000;
    const page = query.page ?? 1;
    qb.skip((page - 1) * limit).take(limit);

    return qb.getMany();
  }
}
