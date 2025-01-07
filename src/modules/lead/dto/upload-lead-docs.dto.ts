import { Type } from 'class-transformer';
import { IsArray, ValidateNested, IsString, IsMongoId } from 'class-validator';

export class UploadLeadDocsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LeadDocumentDto)
  documents: LeadDocumentDto[];
}

export class LeadDocumentDto {
  @IsString()
  documentType: string;

  @IsMongoId()
  attachmentId: string;
}
