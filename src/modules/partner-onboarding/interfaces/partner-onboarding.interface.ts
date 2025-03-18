// export interface IPartnerOnboarding {
//   fullName: string;
//   businessName?: string;
//   address?: string;
//   email: string;
//   phoneNumber: string;
//   service: string;
//   country: string;
//   documents: {
//     type: string;
//     category: string;
//     fileUrl: string;
//   }[];
//   status: string;
//   comments: string;
//   submissionDate: Date;
// }

export interface IPartnerOnboarding {
  fullName: string;
  businessName?: string;
  address?: string;
  email: string;
  phoneNumber: string;
  services: string[];
  serviceIds: string[];
  countryIds: string[];
  state?: string;
  pincode?: number;
  country: string;
  hourlyRate?: number;
  percentageShare?: number;
  paymentDetails: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    accountHolderName: string;
    accountType: string;
    upiId?: string;
    cancelChequeAttachmentId?: string;
  };
  certificate: any[];
  experience: any[];
  legal: any[];
  password: string;
  status: string;
  comments: string;
  submissionDate: Date;
  lastUpdated: Date;
}
