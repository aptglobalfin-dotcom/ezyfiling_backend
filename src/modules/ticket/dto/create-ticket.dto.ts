import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsArray,
  IsOptional,
} from 'class-validator';
import { TicketType, TicketService } from '../../../common/enums/ticket.enum';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(TicketType)
  type: TicketType;

  @IsEnum(TicketService)
  service: TicketService;

  @IsArray()
  @IsOptional()
  attachmentIds?: string[];
}
