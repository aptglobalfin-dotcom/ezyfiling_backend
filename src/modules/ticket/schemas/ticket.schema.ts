import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { TicketStatus, TicketType } from '../../../common/enums/ticket.enum';

@Schema({ timestamps: true })
export class Ticket extends Document {
  @Prop({ required: true })
  ticketNo: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: String, default: '' })
  remarks: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser', default: null })
  assignedTo: Types.ObjectId;

  @Prop({
    type: String,
    enum: TicketStatus,
    default: TicketStatus.OPEN,
  })
  status: TicketStatus;

  @Prop({
    type: String,
    enum: TicketType,
    required: true,
  })
  type: TicketType;

  @Prop({ type: Types.ObjectId, ref: 'Service' })
  service: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Attachment' }] })
  attachments: Types.ObjectId[];
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);
