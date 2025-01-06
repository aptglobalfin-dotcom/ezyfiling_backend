import { Document } from 'mongoose';

export interface IPartnerOnboarding {
  fullName: string;
  businessName?: string;
  address?: string;
  email: string;
  phoneNumber: string;
  service: string;
  country: string;
  documents: {
    type: string;
    category: string;
    fileUrl: string;
  }[];
  status: string;
  submissionDate: Date;
}
