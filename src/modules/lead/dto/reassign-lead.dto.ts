import { IsMongoId, IsNumber, IsOptional, IsString } from 'class-validator';

export class ReassignLeadDto {
  @IsMongoId()
  newAssigneeId: string;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsOptional()
  @IsNumber()
  percentageShare?: number;
}
