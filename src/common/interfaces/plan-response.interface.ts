interface Document {
  inputType: string;
  name: string;
  description: string;
  _id: string;
}

interface Country {
  _id: string;
  identifier: string;
  __v: number;
  code: string;
  createdAt: string;
  isActive: boolean;
  name: string;
  updatedAt: string;
}

interface Service {
  _id: string;
  name: string;
  __v: number;
  countries: Country[];
  createdAt: string;
  description: string;
  planGroups: string[];
  plans: string[];
  updatedAt: string;
  coupons: string[];
  directPlan: boolean;
}

export interface PlanResponse {
  success: boolean;
  message: string;
  data: {
    notes: any[];
    questions: any[];
    _id: string;
    name: string;
    planGroupId: string;
    __v: number;
    createdAt: string;
    description: string;
    features: string[];
    icon: string;
    logic: string;
    price: number;
    priceType: string;
    planDuration: number;
    requiredDocuments: Document[];
    service: Service;
    type: string;
    updatedAt: string;
    per_hour: boolean;
  };
}
