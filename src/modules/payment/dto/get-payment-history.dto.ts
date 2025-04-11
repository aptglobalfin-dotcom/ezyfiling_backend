import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentStatus, PaymentSort } from '../enums';

export class GetPaymentHistoryDto {
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @IsOptional()
  @IsEnum(PaymentSort)
  sort?: PaymentSort;

  @IsOptional()
  @IsString()
  serviceId?: string;
}
