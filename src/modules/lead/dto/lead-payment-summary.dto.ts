import { Type } from 'class-transformer';
import { IsMongoId, IsOptional, IsString } from 'class-validator';
import { LeadType, NewLeadStatus, WipLeadStatus } from '../enums';

export class LeadPaymentSummaryDto {
  @IsMongoId()
  @IsOptional()
  leadId?: string;

  @IsOptional()
  @IsMongoId()
  partnerId?: string;

  @IsOptional()
  @IsString()
  leadType?: LeadType;

  @IsOptional()
  @IsString()
  leadStatus?: NewLeadStatus | WipLeadStatus;

  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  endDate?: Date;
}
