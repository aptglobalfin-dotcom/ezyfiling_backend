import {
  IsNotEmpty,
  IsNumber,
  IsMongoId,
  IsString,
  IsOptional,
  IsObject,
} from 'class-validator';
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

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsObject()
  planMetadata?: Record<string, any>;
}
