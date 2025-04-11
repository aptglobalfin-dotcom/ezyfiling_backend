import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsMongoId,
} from 'class-validator';
import { CouponType } from '../enums';

export class CreateCouponDto {
  @IsNotEmpty()
  code: string;

  @IsDateString()
  expiryDate: Date;

  @IsEnum(CouponType)
  type: CouponType;

  @IsNumber()
  @IsPositive()
  value: number;

  @IsMongoId()
  serviceId: string;
}
