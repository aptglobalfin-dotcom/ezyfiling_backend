import { LeadResponse } from '../../../common/interfaces/lead-response.interface';
import { PaymentStatus } from '../enums';
import { Types } from 'mongoose';
export interface IPaymentTimelineMetadata {
  paymentId?: Types.ObjectId | string;
  paymentAssignmentId?: Types.ObjectId | string;
  amount?: number;
  assigneeId?: Types.ObjectId | string;
  paymentStatus?: PaymentStatus;
  orderId?: string;
  serviceName?: string;
  leadData: LeadResponse;
}
