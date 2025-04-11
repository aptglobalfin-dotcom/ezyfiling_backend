import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum TicketLogAction {
  TICKET_CREATED = 'TICKET_CREATED',
  STATUS_UPDATED = 'STATUS_UPDATED',
  ASSIGNEE_CHANGED = 'ASSIGNEE_CHANGED',
  MESSAGE_ADDED = 'MESSAGE_ADDED',
}

@Schema({ timestamps: true })
export class TicketLog extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Ticket', required: true })
  ticketId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  performedBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: TicketLogAction,
    required: true,
  })
  action: TicketLogAction;

  @Prop({ type: Object })
  previousState: Record<string, any>;

  @Prop({ type: Object })
  newState: Record<string, any>;

  @Prop({ type: String, default: '' })
  remarks: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;
}

export const TicketLogSchema = SchemaFactory.createForClass(TicketLog);
