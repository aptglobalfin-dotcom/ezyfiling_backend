import { IsMongoId, IsOptional } from 'class-validator';

export class LeadPaymentSummaryDto {
  @IsMongoId()
  @IsOptional()
  leadId?: string;

  @IsOptional()
  @IsMongoId()
  partnerId?: string;
}
