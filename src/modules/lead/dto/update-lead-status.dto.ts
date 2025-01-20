import { IsEnum, IsOptional, IsString } from 'class-validator';
import { NewLeadStatus, WipLeadStatus } from '../enums';

export class UpdateLeadStatusDto {
  @IsEnum({ ...WipLeadStatus, ...NewLeadStatus })
  status: WipLeadStatus | NewLeadStatus;

  @IsString()
  @IsOptional()
  comment?: string;
}
