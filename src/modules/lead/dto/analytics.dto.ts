import { Transform } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
} from 'class-validator';
import { TimeAggregation } from '../../payment/enums';

export enum AnalyticsType {
  WIP = 'WIP_LEAD',
  NEW = 'NEW_LEAD',
  SUPPORT = 'SUPPORT',
}

export class AnalyticsDto {
  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsEnum(TimeAggregation)
  timeAggregation: TimeAggregation;

  @IsOptional()
  @IsEnum(AnalyticsType)
  type?: AnalyticsType;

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
}
