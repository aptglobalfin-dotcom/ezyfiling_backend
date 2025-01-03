import { PlanGroupType } from '../enums';

export interface IPlanGroupData {
  type: PlanGroupType;
  name: string;
  description: string;
  features: string[];
  price: number;
  subGroups?: IPlanGroupData[];
  questions?: any[]; // You can make this more specific based on your question type
  plans?: any[]; // You can make this more specific based on your plan type
}
