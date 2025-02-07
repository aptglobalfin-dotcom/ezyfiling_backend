import { Type } from 'class-transformer';
import {
  IsArray,
  ValidateNested,
  IsString,
  IsMongoId,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';
import { DocumentInputType } from '../../../modules/service/enums';

export class UploadLeadDocsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LeadDocumentDto)
  documents: LeadDocumentDto[];
}

export class LeadDocumentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @IsEnum(DocumentInputType)
  inputType: DocumentInputType;

  @IsMongoId({ each: true })
  @IsOptional()
  attachmentIds?: string[]; // For FILE type

  @IsString()
  @IsOptional()
  textValue?: string; // For TEXT type

  @IsBoolean()
  @IsOptional()
  downloaded?: boolean; // For RELEVANT type
}
