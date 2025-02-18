import { LeadResponse } from '../../../common/interfaces/lead-response.interface';
import { PaymentStatus } from '../enums';
import { Types } from 'mongoose';
export interface IPaymentTimelineMetadata {
  paymentId?: Types.ObjectId | string;
  paymentAssignmentId?: Types.ObjectId | string;
  paymentAssignment?: Record<string, any>;
  amount?: number;
  assigneeId?: Types.ObjectId | string;
  assignee: Record<string, any>;
  paymentStatus?: PaymentStatus;
  orderId?: string;
  serviceName?: string;
  leadData: LeadResponse;
}
