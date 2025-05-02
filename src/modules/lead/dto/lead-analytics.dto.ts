import { IsEnum, IsMongoId, IsOptional, IsArray } from 'class-validator';
import { Transform } from 'class-transformer';
import { LeadType } from '../enums';

export class LeadAnalyticsDto {
  @IsOptional()
  @IsEnum(LeadType)
  leadType?: LeadType;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsMongoId({ each: true })
  assigneeIds?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsMongoId({ each: true })
  countryIds?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  serviceIds?: string[];

  @IsOptional()
  @IsMongoId()
  teamId?: string;
}
