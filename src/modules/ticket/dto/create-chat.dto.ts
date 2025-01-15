import {
  IsNotEmpty,
  IsString,
  IsArray,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { UserType } from 'src/modules/lead/enums';

export class CreateChatMessageDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  ticketId: string;

  @IsNotEmpty()
  @IsEnum(UserType)
  senderType: UserType;

  @IsArray()
  @IsOptional()
  attachmentIds?: string[];
}
