import {
  IsString,
  IsArray,
  IsEnum,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ServiceType, CountryIdentifier } from '../../service/enums';

class PaymentDetailsDto {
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
  accountType: 'savings' | 'current';

  @IsString()
  @IsOptional()
  upiId?: string;
}

class CertificateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}

class ExperienceDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}

class LegalDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @IsString({ each: true })
  attachments: string[];
}

export class CreatePartnerDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsEmail()
  email: string;

  @IsString()
  phoneNumber: string;

  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services: ServiceType[];

  @IsString()
  country: CountryIdentifier;

  @ValidateNested()
  @Type(() => PaymentDetailsDto)
  paymentDetails: PaymentDetailsDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificateDto)
  certificate: CertificateDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExperienceDto)
  experience: ExperienceDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LegalDto)
  legal: LegalDto[];
}
