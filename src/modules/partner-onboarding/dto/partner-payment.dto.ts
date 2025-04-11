import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
export class PartnerPaymentDto {
  @IsString()
  @IsNotEmpty()
  accountNumber: string;

  @IsString()
  @IsNotEmpty()
  bankName: string;

  @IsString()
  @IsNotEmpty()
  ifscCode: string;

  @IsString()
  @IsNotEmpty()
  accountHolderName: string;

  @IsEnum(['savings', 'current'])
  accountType: string;

  @IsString()
  @IsOptional()
  upiId?: string;
}
