import { IsEmail, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class LocationDto {
  @IsString()
  latitude: string;

  @IsString()
  longitude: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsString()
  @IsOptional()
  deviceType?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  browser?: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => LocationDto)
  location?: LocationDto;
}
