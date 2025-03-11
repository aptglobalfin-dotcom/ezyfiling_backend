import { TaxDetailsDto } from '../../../modules/lead/dto/create-lead.dto';
import { LeadResponse } from '../../../common/interfaces/lead-response.interface';
import { PaymentStatus } from '../enums';
import { Types } from 'mongoose';
export interface IPaymentTimelineMetadata {
  paymentId?: Types.ObjectId | string;
  paymentAssignmentId?: Types.ObjectId | string;
  paymentAssignment?: Record<string, any>;
  amount?: number;
  finalPrice?: number;
  assigneeId?: Types.ObjectId | string;
  assignee: Record<string, any>;
  paymentStatus?: PaymentStatus;
  orderId?: string;
  serviceName?: string;
  leadData: LeadResponse;
  taxDetails?: TaxDetailsDto;
}

export interface ITaxUpdateTimelineMetadata extends IPaymentTimelineMetadata {
  previousTaxDetails?: {
    taxNumber?: string;
    companyName?: string;
    companyAddress?: string;
    additionalDetails?: Record<string, any>;
  };
  updatedTaxDetails: {
    taxNumber: string;
    companyName: string;
    companyAddress?: string;
    additionalDetails?: Record<string, any>;
  };
}
