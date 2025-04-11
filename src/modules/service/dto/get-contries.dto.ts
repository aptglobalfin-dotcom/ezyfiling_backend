import { IsOptional, IsString } from 'class-validator';

export class GetCountriesDto {
  @IsOptional()
  @IsString()
  userId?: string;
}
