import {
  IsString,
  IsArray,
  IsEnum,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  ValidateNested,
  IsStrongPassword,
  IsNumber,
  IsMongoId,
  IsBoolean,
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

  @IsString()
  @IsOptional()
  cancelChequeAttachmentId?: string;
}

class CertificateDto {
  @IsOptional()
  @IsString()
  ICAIMembershipNumber: string;

  @IsOptional()
  @IsString()
  ICSIMembershipNumber: string;

  @IsOptional()
  @IsString()
  legalPracticeCertificationNumber: string;
}

class ExperienceDto {
  @IsString()
  @IsNotEmpty()
  qualification: string;

  @IsString()
  @IsNotEmpty()
  yearOfExperience: string;

  @IsOptional()
  @IsString()
  previousProjectsOrClients?: string;
}

class LegalDto {
  @IsOptional()
  @IsBoolean()
  undertakingAttachmentId: boolean;

  @IsString()
  @IsNotEmpty()
  companyOrPersonalProfileAttachmentId: string;
}

class gstDto {
  @IsOptional()
  @IsString()
  gstNo: string;

  @IsOptional()
  @IsString()
  gstAttachmentId?: string;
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

  @IsArray()
  @IsNotEmpty()
  @IsMongoId({ each: true })
  countryIds: string[];

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  pincode?: string;

  @IsArray()
  serviceIds: string[];

  @IsEmail()
  email: string;

  @IsString()
  phoneNumber: string;

  @IsString()
  panCardAttachmentId: string;

  @IsString()
  aadharCardAttachmentId: string;

  @IsOptional()
  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services: ServiceType[];

  @IsString()
  country: CountryIdentifier;

  @ValidateNested()
  @Type(() => PaymentDetailsDto)
  paymentDetails: PaymentDetailsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => gstDto)
  gstDetails: gstDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ExperienceDto)
  experience: ExperienceDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CertificateDto)
  certificate: CertificateDto;

  @ValidateNested()
  @Type(() => LegalDto)
  legal: LegalDto;

  // @IsStrongPassword({
  //   minLength: 8,
  //   minLowercase: 1,
  //   minUppercase: 1,
  //   minNumbers: 1,
  //   minSymbols: 1,
  // })
  // @IsOptional()
  // password?: string;

  @IsNumber()
  @IsOptional()
  hourlyRate: number;

  @IsNumber()
  @IsOptional()
  percentageShare: number;
}
