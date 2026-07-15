import { Test } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LocusService } from './locus.service';
import { Locus } from './entities/locus.entity';
import { Role } from '../auth/role.enum';
import { SideloadOption } from './enums/sideload-option.enum';
import { LIMITED_ALLOWED_REGION_IDS } from './limited-allowed-region-ids.const';
import { LocusQueryDto } from './dto/locus-query.dto';
import { AuthUser } from '../auth/jwt.strategy';

describe('LocusService', () => {
  let service: LocusService;
  let qb: any; // mock query builder — fine to leave as any, it's a test double, not app code

  const normalUser: AuthUser = {
    userId: 2,
    username: 'normal',
    role: Role.NORMAL,
  };
  const adminUser: AuthUser = {
    userId: 1,
    username: 'admin',
    role: Role.ADMIN,
  };
  const limitedUser: AuthUser = {
    userId: 3,
    username: 'limited',
    role: Role.LIMITED,
  };

  const emptyQuery: LocusQueryDto = { sortOrder: 'ASC', page: 1, limit: 1000 };

  beforeEach(async () => {
    qb = {
      leftJoin: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([
        {
          id: '1',
          assemblyId: 'Rrox_v1',
          locusName: 'test-locus',
          publicLocusName: 'PUB1',
          chromosome: '4A',
          strand: '1',
          locusStart: 100,
          locusStop: 200,
          memberCount: 1,
          locusMembers: [
            {
              id: '1',
              ursTaxid: 'URS1_1',
              regionId: 86118093,
              locusId: '1',
              membershipStatus: 'member',
            },
          ],
        },
      ]),
    };

    const module = await Test.createTestingModule({
      providers: [
        LocusService,
        {
          provide: getRepositoryToken(Locus),
          useValue: { createQueryBuilder: jest.fn(() => qb) },
        },
      ],
    }).compile();

    service = module.get(LocusService);
  });

  it('rejects sideloading for the normal role', async () => {
    const query: LocusQueryDto = {
      ...emptyQuery,
      sideload: SideloadOption.LOCUS_MEMBERS,
    };
    await expect(service.findAll(query, normalUser)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('strips non-rl columns for the normal role', async () => {
    const result = await service.findAll(emptyQuery, normalUser);
    expect(result[0]).not.toHaveProperty('locusMembers');
    expect(result[0]).toHaveProperty('assemblyId');
  });

  it('forces the allowed regionId filter for the limited role regardless of input', async () => {
    const query: LocusQueryDto = { ...emptyQuery, regionId: 999999 };
    await service.findAll(query, limitedUser);

    expect(qb.andWhere).toHaveBeenCalledWith(
      'members.regionId IN (:...allowedRegions)',
      { allowedRegions: LIMITED_ALLOWED_REGION_IDS },
    );
  });

  it('allows sideloading and full columns for the admin role', async () => {
    const query: LocusQueryDto = {
      ...emptyQuery,
      sideload: SideloadOption.LOCUS_MEMBERS,
    };
    const result = await service.findAll(query, adminUser);

    expect(qb.leftJoinAndSelect).toHaveBeenCalledWith(
      'locus.locusMembers',
      'members',
    );
    expect(result[0]).toHaveProperty('locusMembers');
  });

  it('defaults pagination to 1000 rows, page 1', async () => {
    await service.findAll(emptyQuery, adminUser);
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(1000);
  });
});
