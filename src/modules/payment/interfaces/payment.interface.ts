import { Types } from 'mongoose';
import { PaymentStatus } from '../enums';
import { IPaymentTimelineMetadata } from './payment-timeline-metadata.interface';

export interface IPayment {
  _id?: Types.ObjectId;
  orderId?: string;
  paymentId?: string;
  invoiceUrl?: string;
  invoiceNo?: string;
  invoiceDate?: string;
  paymentMethod?: string;
  amount?: number;
  amountShare?: number;
  currency?: string;
  status?: PaymentStatus;
  userId?: Types.ObjectId;
  planId?: {
    _id?: Types.ObjectId;
    name?: string;
    planGroupId?: null;
    __v?: number;
    createdAt?: Date;
    description?: string;
    sacCode?: string;
    features?: string[];
    icon?: string;
    notes?: any[];
    per_hour?: boolean;
    price?: number;
    priceType?: string;
    questions?: any[];
    requiredDocuments?: Array<{
      inputType?: string;
      name?: string;
      description?: string;
      _id?: Types.ObjectId;
    }>;
    service?: {
      countries: Array<{
        code: string;
        name: string;
        sequenceNo: number;
        identifier: string;
      }>;
    };
    type?: string;
    updatedAt?: Date;
    planDuration?: number;
    descriptionOfCode?: string;
  };
  metadata?: IPaymentTimelineMetadata;
  coupon?: {
    _id?: Types.ObjectId;
    code?: string;
    expiryDate?: Date;
    type?: string;
    value?: number;
    service?: string;
    used?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    __v?: number;
  };
  discountAmount?: number;
  assignment?: Types.ObjectId;
  lead?: Types.ObjectId;
  taxBreakdown?: Array<{
    name?: string;
    percentage?: number;
    amount?: number;
    isApplied?: boolean;
    metadata?: {
      description?: string;
      components?: Record<string, number>;
    };
    _id?: Types.ObjectId;
  }>;
  totalTaxAmount?: number;
  taxDetails?: {
    taxNumber: string;
    companyName: string;
    companyAddress?: string;
    additionalDetails?: Record<string, any>;
  };
  finalPrice?: number;
  planMetadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
  __v?: number;
}
