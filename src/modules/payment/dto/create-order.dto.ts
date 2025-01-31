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

  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  @IsMongoId()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsOptional()
  currency: string = 'INR';

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
