import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateLeadDto {
  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  @IsOptional()
  @IsString()
  payment_id?: string;
}
