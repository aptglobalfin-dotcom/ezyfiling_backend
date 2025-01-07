import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { LeadStatus, LeadType } from '../enums';

export class LeadFilterDto {
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @IsOptional()
  @IsMongoId()
  assignedTo?: string;

  @IsNotEmpty()
  @IsEnum(LeadType)
  leadType: LeadType;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
