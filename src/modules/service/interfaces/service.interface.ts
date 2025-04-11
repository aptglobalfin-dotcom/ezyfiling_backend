export interface IServiceResponse {
  id: string;
  name: string;
  description: string;
  countries: any[];
  planGroups: IPlanGroupResponse[];
  plans: IPlanResponse[];
}

export interface IPlanGroupResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  questions: IQuestionResponse[];
  plans: IPlanResponse[];
}

export interface IQuestionResponse {
  id: string;
  questionId: string;
  text: string;
  type: string;
  options: string[];
}

export interface IPlanResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  per_hour?: boolean;
  features: string[];
  icon: string;
  notes: string[];
  service: IServiceResponse;
}
