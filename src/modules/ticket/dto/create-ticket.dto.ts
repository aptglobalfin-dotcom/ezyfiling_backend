import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsArray,
  IsOptional,
  IsMongoId,
} from 'class-validator';
import { TicketType } from '../../../common/enums/ticket.enum';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNotEmpty()
  @IsEnum(TicketType)
  type: TicketType;

  @IsNotEmpty()
  @IsMongoId()
  serviceId: string;

  @IsArray()
  @IsOptional()
  attachmentIds?: string[];
}
