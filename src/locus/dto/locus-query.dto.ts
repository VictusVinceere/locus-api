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

export class LocusQueryDto {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  id?: number;

  @IsOptional()
  @IsString() // confirmed text in the real DB, not int
  assemblyId?: string;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  regionId?: number;

  @IsOptional()
  @IsString()
  membershipStatus?: string;

  @IsOptional()
  @IsIn(Object.values(LocusSortField))
  sortBy?: LocusSortField;

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 1000;

  @IsOptional()
  @IsEnum(SideloadOption)
  sideload?: SideloadOption;
}
