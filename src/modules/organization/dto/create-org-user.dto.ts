import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Permission } from '../enums/permissions.enum';

export class CreateOrgUserDto {
  @IsMongoId()
  @IsOptional()
  profileImageId?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  // @IsString()
  // @IsNotEmpty()
  // password: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsArray()
  @IsNotEmpty()
  @IsMongoId({ each: true })
  countryIds: string[];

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
  @IsMongoId({ each: true })
  @IsOptional()
  reportingTeamIds?: string[];

  @IsArray()
  @IsEnum(Permission, { each: true })
  @IsOptional()
  permissions?: Permission[];

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  serviceIds?: string[];

  @IsNumber()
  @IsOptional()
  hourlyRate?: number;

  @IsNumber()
  @IsOptional()
  percentageShare?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  employee_id?: string;
}
