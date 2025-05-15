import {IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TaxDetailsDto } from '../../lead/dto/create-lead.dto';

export class UpdateTaxDetailDto {

  @IsString()
  orderId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => TaxDetailsDto)
  taxDetails?: TaxDetailsDto;
}
