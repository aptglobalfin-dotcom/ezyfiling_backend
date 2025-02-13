import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
  Max,
  IsString,
} from 'class-validator';
import { PartnerStatus } from '../enums/document-types.enum';
import { ServiceType } from '../../service/enums';

export class PartnerFilterDto {
  @IsOptional()
  @IsEnum(PartnerStatus)
  status?: PartnerStatus;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  orderBy?: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services?: ServiceType[];

  @IsOptional()
  @Transform(({ value }) =>
  typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  countryIds?: string[];




  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(2000)
  @Max(new Date().getFullYear())
  year?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  limit: number = 10;
}
