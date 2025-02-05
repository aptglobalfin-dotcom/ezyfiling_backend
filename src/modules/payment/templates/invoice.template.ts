export const generateInvoiceHTML = (data: {
  payment: any;
  serviceDetails: any;
}) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .company-name {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .service-name {
          font-size: 18px;
          color: #444;
          margin-bottom: 15px;
        }
        
        .registration-numbers {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          font-size: 14px;
        }
        
        .payment-details {
          margin-bottom: 30px;
        }
        
        .payment-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        
        .amount-section {
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
        
        .amount-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-name">APT Global</div>
        <div class="service-name">${data.payment.planId.service.name}</div>
      </div>

      <div class="registration-numbers">
        <div>GSTIN: ABCDEF12345ABCD</div>
        <div>CIN: ABCD123455CDEB</div>
      </div>

      <div class="payment-details">
        <div class="payment-row">
          <span>Payment Date:</span>
          <span>${new Date(data.payment.createdAt).toLocaleDateString('en-IN')}</span>
        </div>
        <div class="payment-row">
          <span>Payment ID:</span>
          <span>${data.payment.paymentId}</span>
        </div>
        <div class="payment-row">
          <span>Payment Method:</span>
          <span>${data.payment.paymentMethod}</span>
        </div>
      </div>

      <div class="amount-section">
        <div class="amount-row">
          <span>Description</span>
          <span>Amount</span>
        </div>
        <div class="amount-row">
          <span>Amount:</span>
          <span>₹${data.payment.amount}</span>
        </div>
      </div>
    </body>
    </html>
  `;
};
