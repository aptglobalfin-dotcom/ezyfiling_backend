export interface IServiceResponse {
  id: string;
  name: string;
  description: string;
  planGroups: IPlanGroupResponse[];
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
  features: string[];
  icon: string;
}
