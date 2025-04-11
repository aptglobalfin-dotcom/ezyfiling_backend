import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { UserType } from '../enums';
import { Transform } from 'class-transformer';

export class GetMyLeadDto {
  @IsNotEmpty()
  @IsString()
  @IsEnum(UserType)
  userType: UserType;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}
