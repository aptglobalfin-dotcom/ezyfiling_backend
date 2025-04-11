import {
  DocumentInputType,
  PlanGroupType,
  PlanType,
  PriceType,
  ctaType,
} from '../enums';

export interface IPlanGroupData {
  lumpsum?: boolean;
  type: PlanGroupType;
  name: string;
  description: string;
  features: string[];
  price: number;
  subGroups?: IPlanGroupData[];
  questions?: any[]; // You can make this more specific based on your question type
  plans?: any[]; // You can make this more specific based on your plan type
}

export interface IPlanData {
  per_hour: boolean;
  name: string;
  type: PlanType;
  description: string;
  price: number;
  ctaType: ctaType;
  sacCode: string;
  descriptionOfCode: string;
  lumpsum?: boolean;
  priceType: PriceType;
  features: string[];
  notes: string[];
  icon: string;
  logic: string;
  planDuration: number;
  requiredDocuments: {
    name: string;
    inputType: DocumentInputType;
    description?: string;
    docLink?: string;
  }[];
  questions?: {
    key: string;
    label: string;
    format: string;
    required: boolean;
  }[];
}
