export interface IRazorpayWebhookData {
  entity: string;
  account_id: string;
  event: string;
  contains: string[];
  payload: {
    payment: {
      entity: {
        id: string;
        entity: string;
        amount: number;
        currency: string;
        status: string;
        order_id: string;
        invoice_id: string | null;
        international: boolean;
        method: string;
        amount_refunded: number;
        refund_status: string | null;
        captured: boolean;
        description: string;
        card_id: string | null;
        bank: string;
        wallet: string | null;
        vpa: string | null;
        email: string;
        contact: string;
        notes: any[];
        fee: number | null;
        tax: number | null;
        error_code: string;
        error_description: string;
        error_source: string;
        error_step: string;
        error_reason: string;
        acquirer_data: {
          bank_transaction_id: string | null;
        };
        created_at: number;
      };
    };
  };
  created_at: number;
}
