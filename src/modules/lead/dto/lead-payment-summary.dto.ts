import { Type } from 'class-transformer';
import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { LeadType, NewLeadStatus, WipLeadStatus } from '../enums';

export class LeadPaymentSummaryDto {
  @IsMongoId()
  @IsOptional()
  leadId?: string;

  @IsOptional()
  @IsMongoId()
  partnerId?: string;

  @IsOptional()
  @IsEnum(LeadType)
  leadType?: LeadType;

  @IsOptional()
  @IsEnum([...Object.values(WipLeadStatus), ...Object.values(NewLeadStatus)])
  leadStatus?: NewLeadStatus | WipLeadStatus;

  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  endDate?: Date;
}
