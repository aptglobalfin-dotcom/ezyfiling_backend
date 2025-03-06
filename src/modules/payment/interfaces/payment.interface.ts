import { Types } from 'mongoose';
import { PaymentStatus } from '../enums';

export interface IPayment {
  _id: Types.ObjectId;
  orderId: string;
  amount: number;
  amountShare: number;
  status: PaymentStatus;
  paymentId?: string;
  metadata?: Record<string, any>;
  coupon?: Types.ObjectId;
  userId: Types.ObjectId;
  planId: {
    _id: Types.ObjectId;
    name: string;
    description: string;
    service: {
      name: string;
      _id: Types.ObjectId;
    };
    requiredDocuments?: Array<{
      name: string;
    }>;
  };
  lead?: Types.ObjectId;
  invoiceUrl?: string;
  createdAt: Date;
}
