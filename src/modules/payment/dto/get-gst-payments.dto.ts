import {
  IsDateString,
  IsOptional,
  IsString,
  IsInt,
  Min,
  IsEnum,
  IsBoolean,
  IsArray,
  IsMongoId,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum PaymentSort {
  LATEST = 'latest',
  OLDEST = 'oldest',
}

export class GetGSTPaymentsDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsMongoId()
  leadId?: string;

  @IsOptional()
  @Transform(({ value }) => 
    typeof value === 'string' ? value.split(',') : value
  )
  @IsArray()
  @IsMongoId({ each: true })
  countryIds?: string[];
  

  @IsOptional()
  @IsString()
  gst?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  withTaxNumber?: boolean = false;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsEnum(PaymentSort)
  sort?: PaymentSort = PaymentSort.LATEST;

  @IsOptional()
  @IsString()
  search?: string;
}
