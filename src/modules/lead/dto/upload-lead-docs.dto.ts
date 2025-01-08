import { Type } from 'class-transformer';
import {
  IsArray,
  ValidateNested,
  IsString,
  IsMongoId,
  IsEnum,
} from 'class-validator';
import { DocumentType } from '../../../modules/service/enums';

export class UploadLeadDocsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LeadDocumentDto)
  documents: LeadDocumentDto[];
}

export class LeadDocumentDto {
  @IsString()
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @IsMongoId()
  attachmentId: string;
}
