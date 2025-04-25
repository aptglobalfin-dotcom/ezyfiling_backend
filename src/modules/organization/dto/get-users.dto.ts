import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Permission } from '../enums/permissions.enum';

export class GetOrgUsersQueryDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page: number = 1;

  @IsOptional()
  @IsMongoId()
  @IsString()
  reportingMangerId?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit: number = 10;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle string input like "1,2,3"
    if (typeof value === 'string') {
      const grades = value.split(',').map((grade) => Number(grade.trim()));
      return grades.filter((grade) => !isNaN(grade));
    }
    // Handle array input
    if (Array.isArray(value)) {
      return value.map(Number).filter((grade) => !isNaN(grade));
    }
    return [];
  })
  @IsArray()
  @IsNumber({}, { each: true })
  grades?: number[];

  @IsOptional()
  @IsString()
  @IsIn(['gt', 'lt', 'eq'])
  gradeFilter?: 'gt' | 'lt' | 'eq';

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((p) => p.trim());
    }
    if (Array.isArray(value)) {
      return value;
    }
    return [];
  })
  @IsMongoId({ each: true })
  designationIds?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsMongoId({ each: true })
  roleIds?: string[];

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((p) => p.trim());
    }
    if (Array.isArray(value)) {
      return value;
    }
    return [];
  })
  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions?: Permission[];

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  latest?: boolean;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsMongoId({ each: true })
  serviceIds?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsMongoId({ each: true })
  countryIds?: string[];

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsMongoId()
  teamId?: string;
}
