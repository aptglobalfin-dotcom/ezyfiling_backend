import { IsMongoId, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TaxDetailsDto } from '../../lead/dto/create-lead.dto';

export class UpdateTaxDetailsDto {
  @IsMongoId()
  timelineEntryId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => TaxDetailsDto)
  taxDetails?: TaxDetailsDto;
}
