import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Types } from 'mongoose';
export class CreateLeadDto {
  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  @IsOptional()
  @IsString()
  payment_id?: string;

  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsOptional()
  @IsString()
  couponId?: Types.ObjectId;
}
