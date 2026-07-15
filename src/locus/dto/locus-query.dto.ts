import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  IsEnum,
} from 'class-validator';
import { LocusSortField } from '../enums/sort-field.enum';
import { SideloadOption } from '../enums/sideload-option.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class LocusQueryDto {
  @ApiPropertyOptional({ description: 'Filter by rnc_locus.id' })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  id?: number;

  @ApiPropertyOptional({ description: 'Filter by rnc_locus.assembly_id' })
  @IsOptional()
  @IsString() // confirmed text in the real DB, not int
  assemblyId?: string;

  @ApiPropertyOptional({ description: 'Filter by rnc_locus_members.region_id' })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  regionId?: number;

  @ApiPropertyOptional({
    description: 'Filter by rnc_locus_members.membership_status',
  })
  @IsOptional()
  @IsString()
  membershipStatus?: string;

  @ApiPropertyOptional({ enum: LocusSortField })
  @IsOptional()
  @IsIn(Object.values(LocusSortField))
  sortBy?: LocusSortField;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'ASC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 1000, description: 'Max rows to return' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 1000;

  @ApiPropertyOptional({
    enum: SideloadOption,
    description: 'Include related data. NOT available to the "normal" role.',
  })
  @IsOptional()
  @IsEnum(SideloadOption)
  sideload?: SideloadOption;
}
