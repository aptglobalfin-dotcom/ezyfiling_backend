import { IsNotEmpty, IsString, IsArray, IsOptional } from 'class-validator';

export class CreateChatMessageDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  ticketId: string;

  @IsArray()
  @IsOptional()
  attachmentIds?: string[];
}
