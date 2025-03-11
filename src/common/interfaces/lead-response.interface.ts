import { Document, Types } from 'mongoose';
import {
  LeadType,
  NewLeadStatus,
  WipLeadStatus,
} from '../../modules/lead/enums';
import { CountryIdentifier } from '../../modules/service/enums';

interface DocumentProgress {
  required: number;
  uploaded: number;
  percentage: number;
}

interface RequiredDocument {
  _id: string;
  inputType: string;
  name: string;
  description: string;
}

interface Country {
  _id: string;
  name: string;
  code: string;
  identifier: CountryIdentifier;
}

interface Service {
  _id: string;
  name: string;
  countries: Country[];
  description: string;
}

interface Plan {
  _id: string;
  name: string;
  description: string;
  requiredDocuments: RequiredDocument[];
  service: Service;
}

interface User {
  _id: string;
  email: string;
  name?: string;
  fullName?: string;
  phone?: string;
}

interface QuestionAnswer {
  key: string;
  value: string;
}

export interface LeadResponse extends Document {
  _id: string | Types.ObjectId;
  type: LeadType;
  payment: any | null;
  plan: Plan;
  leadNo: string;
  createdBy: User | null;
  assignedTo: User | null;
  status: NewLeadStatus | WipLeadStatus;
  documents: any[];
  messages: any[];
  timeline: any[];
  priority: boolean;
  questionAnswers: QuestionAnswer[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  documentProgress: DocumentProgress;
}

export interface ILeadResponseWrapper {
  success: boolean;
  message: string;
  data: LeadResponse;
}
