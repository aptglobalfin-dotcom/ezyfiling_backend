import { Type } from 'class-transformer';
import { IsEmail, IsOptional, IsString, ValidateNested } from 'class-validator';

export class LocationDto {
  @IsString()
  latitude: string;

  @IsString()
  longitude: string;
}

export class OrgLoginDto {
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
