export interface ITaxBreakdown {
  name: string;
  percentage: number;
  amount: number;
  isApplied: boolean;
  metadata?: Record<string, any>;
}

export interface IPriceBreakdown {
  originalPrice: number;
  taxBreakdown: ITaxBreakdown[];
  totalTaxAmount: number;
  finalPrice: number;
  currency: string;
}
