import {
  IsArray,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Permission } from '../enums/permissions.enum';
import { Country } from '../enums/countries.enums';

export class CreateOrgUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsArray()
  @IsEnum(Country, { each: true })
  @IsNotEmpty()
  countries: Country[];

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsMongoId()
  @IsNotEmpty()
  roleId: string;

  @IsMongoId()
  @IsNotEmpty()
  designationId: string;

  @IsMongoId()
  @IsOptional()
  reportingManagerId?: string;

  @IsArray()
  @IsEnum(Permission, { each: true })
  @IsOptional()
  permissions?: Permission[];

  @IsNumber()
  @IsOptional()
  hourlyRate?: number;

  @IsNumber()
  @IsOptional()
  percentageShare?: number;
}
