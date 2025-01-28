import { IsString, IsOptional } from 'class-validator';

export class PaymentCallbackQueryDto {
  @IsString()
  @IsOptional()
  razorpay_payment_id: string;

  @IsString()
  @IsOptional()
  razorpay_payment_link_id: string;

  @IsString()
  @IsOptional()
  razorpay_payment_link_reference_id: string;

  @IsString()
  @IsOptional()
  razorpay_payment_link_status: string;

  @IsString()
  @IsOptional()
  razorpay_signature: string;
}
