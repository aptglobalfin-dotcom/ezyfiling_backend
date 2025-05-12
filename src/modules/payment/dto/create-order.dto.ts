import {
  IsNotEmpty,
  IsNumber,
  IsMongoId,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ITaxBreakdown } from '../interfaces/tax-calculation.interface';
import { TaxDetailsDto } from '../../lead/dto/create-lead.dto';

export class CreateOrderDto {
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsNumber()
  @IsNotEmpty()
  amountShare: number;

  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  @IsMongoId()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsOptional()
  currency: string = 'INR';

  @IsString()
  @IsOptional()
  couponId?: string;

  @IsNumber()
  @IsOptional()
  discountAmount?: number;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => Object)
  taxBreakdown?: ITaxBreakdown[];

  @IsNumber()
  @IsOptional()
  totalTaxAmount?: number;

  @IsNumber()
  @IsOptional()
  IGST?: number;

  @IsNumber()
  @IsOptional()
  CGST?: number;

  @IsNumber()
  @IsOptional()
  SGST?: number;

  @IsNumber()
  @IsOptional()
  finalPrice: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => TaxDetailsDto)
  taxDetails?: TaxDetailsDto;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsObject()
  planMetadata?: Record<string, any>;
}
