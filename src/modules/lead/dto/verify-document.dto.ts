import { IsBoolean, IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { DocumentStatus } from '../enums';

export class VerifyDocumentDto {
  @IsBoolean()
  @IsNotEmpty()
  isVerified: boolean;

  @IsNotEmpty()
  @IsEnum(DocumentStatus)
  status: DocumentStatus;

  @IsString()
  @IsNotEmpty()
  remarks?: string;
}
