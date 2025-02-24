import { IsMongoId, IsOptional } from 'class-validator';

export class LeadPaymentSummaryDto {
  @IsMongoId()
  leadId: string;

  @IsOptional()
  @IsMongoId()
  partnerId?: string;
}
