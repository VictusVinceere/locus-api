import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Locus } from './entities/locus.entity';
import { LocusQueryDto } from './dto/locus-query.dto';
import { SideloadOption } from './enums/sideload-option.enum';
import { AuthUser } from '../auth/jwt.strategy';
import { Role } from '../auth/role.enum';
import { RL_ONLY_COLUMNS } from './rl-columns.const';
import { LIMITED_ALLOWED_REGION_IDS } from './limited-allowed-region-ids.const';

@Injectable()
export class LocusService {
  constructor(
    @InjectRepository(Locus)
    private locusRepo: Repository<Locus>,
  ) {}

  async findAll(query: LocusQueryDto, user: AuthUser) {
    if (
      query.sideload === SideloadOption.LOCUS_MEMBERS &&
      user.role === Role.NORMAL
    ) {
      throw new ForbiddenException('normal role cannot use sideloading');
    }
    const qb = this.locusRepo.createQueryBuilder('locus');
    const wantsMembers = query.sideload === SideloadOption.LOCUS_MEMBERS;

    const needsJoin =
      wantsMembers ||
      query.regionId !== undefined ||
      query.membershipStatus !== undefined ||
      user.role === Role.LIMITED;

    if (needsJoin) {
      if (wantsMembers) {
        qb.leftJoinAndSelect('locus.locusMembers', 'members');
      } else {
        qb.leftJoin('locus.locusMembers', 'members');
      }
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
    if (user.role === Role.LIMITED) {
      qb.andWhere('members.regionId IN (:...allowedRegions)', {
        allowedRegions: LIMITED_ALLOWED_REGION_IDS,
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

    const results = await qb.getMany();

    if (user.role === Role.NORMAL) {
      return results.map((row) => this.pickRlColumns(row));
    }

    return results;
  }

  private pickRlColumns(row: Locus) {
    const picked: Record<string, unknown> = {};
    for (const key of RL_ONLY_COLUMNS) {
      picked[key] = (row as unknown as Record<string, unknown>)[key];
    }
    return picked;
  }
}
