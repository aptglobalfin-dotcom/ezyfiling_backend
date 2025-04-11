import { IsMongoId, IsOptional, IsString } from 'class-validator';

export class ReassignLeadDto {
  @IsMongoId()
  newAssigneeId: string;

  @IsString()
  @IsOptional()
  comment?: string;
}
