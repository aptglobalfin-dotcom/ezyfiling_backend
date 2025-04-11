import { Document, Types } from 'mongoose';
import { LeadTimelineAction, LeadType, UserType } from '../enums';
import { IPaymentTimelineMetadata } from '../../payment/interfaces/payment-timeline-metadata.interface';

export interface ITimelineEntry extends Document {
  lead: Types.ObjectId | string;
  leadType: LeadType;
  action: LeadTimelineAction;
  performedBy?: Types.ObjectId | string;
  performedByType: UserType;
  userVisible: boolean;
  metadata: IPaymentTimelineMetadata;
  createdAt: Date;
  updatedAt: Date;
}
