import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class GeneratePaymentDto {
  @IsNotEmpty()
  @IsMongoId()
  leadId: string;

  @IsOptional()
  @IsMongoId()
  assigneeId?: string;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  hourlyRate?: number;

  @IsOptional()
  @IsNumber()
  percentageShare?: number;

  @IsOptional()
  @IsString()
  comment?: string;
}
