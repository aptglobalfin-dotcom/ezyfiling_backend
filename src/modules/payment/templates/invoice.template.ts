// export const generateInvoiceHTML = (data: {
//   payment: any;
//   serviceDetails: any;
// }) => {
//   return `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <style>
//         body {
//           font-family: Arial, sans-serif;
//           max-width: 800px;
//           margin: 0 auto;
//           padding: 20px;
//         }
        
//         .header {
//           text-align: center;
//           margin-bottom: 30px;
//         }
        
//         .company-name {
//           font-size: 24px;
//           font-weight: bold;
//           margin-bottom: 10px;
//         }
        
//         .service-name {
//           font-size: 18px;
//           color: #444;
//           margin-bottom: 15px;
//         }
        
//         .registration-numbers {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 20px;
//           font-size: 14px;
//         }
        
//         .payment-details {
//           margin-bottom: 30px;
//         }
        
//         .payment-row {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 10px;
//         }
        
//         .amount-section {
//           border-top: 1px solid #ddd;
//           padding-top: 20px;
//         }
        
//         .amount-row {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 10px;
//           font-weight: bold;
//         }
//       </style>
//     </head>
//     <body>
//       <div class="header">
//         <div class="company-name">APT Global</div>
//         <div class="service-name">${data.payment.planId.service.name}</div>
//       </div>

//       <div class="registration-numbers">
//         <div>GSTIN: ABCDEF12345ABCD</div>
//         <div>CIN: ABCD123455CDEB</div>
//       </div>

//       <div class="payment-details">
//         <div class="payment-row">
//           <span>Payment Date:</span>
//           <span>${new Date(data.payment.createdAt).toLocaleDateString('en-IN')}</span>
//         </div>
//         <div class="payment-row">
//           <span>Payment ID:</span>
//           <span>${data.payment.paymentId}</span>
//         </div>
//         <div class="payment-row">
//           <span>Payment Method:</span>
//           <span>${data.payment.paymentMethod}</span>
//         </div>
//       </div>

//       <div class="amount-section">
//         <div class="amount-row">
//           <span>Description</span>
//           <span>Amount</span>
//         </div>
//         <div class="amount-row">
//           <span>Amount:</span>
//           <span>₹${data.payment.amount}</span>
//         </div>
//       </div>
//     </body>
//     </html>
//   `;
// };
export const generateInvoiceHTML = (data: {
  payment: any;
  serviceDetails:any;
  customerDetails: any;
}) => {
   
  const subTotal = data.payment.amount;
  const sgst = subTotal * 0.09;
  const cgst = subTotal * 0.09;
  const total = subTotal + sgst + cgst;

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
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        
        .company-info {
          text-align: left;
        }
        
        .company-name {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        
        .invoice-date {
          text-align: right;
        }
        
        .customer-info {
          margin-bottom: 30px;
        }
        
        .invoice-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        
        .invoice-table th, .invoice-table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        
        .invoice-table th {
          background-color: #f8f9fa;
        }
        
        .amount-section {
          width: 300px;
          margin-left: auto;
        }
        
        .amount-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <div class="company-name">APT GLOBAL Fincon Private Limited</div>
          <div>GSTIN: 27AAYCA8735H1ZY</div>
          <div>301, floreeat CHS, Nr Bhawans College,</div>
          <div>Andheri West, Mumbai 400058, India</div>
          <div>Mobile: +9199999999</div>
          <div>Email: ezyfilingtechnology@gmail.com</div>
          <div>Website: ezyfiling.com</div>
        </div>
        <div class="invoice-date">
          <div>Date: ${new Date(data.payment.createdAt).toLocaleDateString('en-IN')}</div>
        </div>
      </div>

      <div class="customer-info">
        <div><strong>To,</strong></div>
        <div>${data.customerDetails.name}</div>
        <div>Phone: ${data.customerDetails.phone}</div>
        <div>Email: ${data.customerDetails.email}</div>
      </div>

      <table class="invoice-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>SAC Code</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${data.serviceDetails.description}</td>
            <td>${data.serviceDetails.sacCode}</td>
            <td>₹${data.payment.amount}</td>
          </tr>
        </tbody>
      </table>

      <div class="amount-section">
        <div class="amount-row">
          <span>Sub Total:</span>
          <span>₹${subTotal}</span>
        </div>
        <div class="amount-row">
          <span>SGST @9%:</span>
          <span>₹${sgst}</span>
        </div>
        <div class="amount-row">
          <span>CGST @9%:</span>
          <span>₹${cgst}</span>
        </div>
        <div class="amount-row" style="font-weight: bold; border-top: 1px solid #ddd; padding-top: 10px;">
          <span>Total:</span>
          <span>₹${total}</span>
        </div>
      </div>
    </body>
    </html>
  `;
};
