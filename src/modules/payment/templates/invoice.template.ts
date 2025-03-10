// import * as path from 'path';
// import * as fs from 'fs';
// export const generateInvoiceHTML = (data: {
//   payment: any;
//   serviceDetails: any;
//   customerDetails: any;
// }) => {
//   // Read the background image
//   const bgPath = path.join(process.cwd(), 'src/assets/images/invoice-bg.png');
//   const background = fs.readFileSync(bgPath).toString('base64');

//   const subTotal = data.payment.amount;
//   const discountAmount = data.payment.discountAmount || 0;
//   const amountAfterDiscount = subTotal - discountAmount;
//   const sgst = amountAfterDiscount* 0.09;
//   const cgst = amountAfterDiscount* 0.09;
//   const total = amountAfterDiscount + sgst + cgst;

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
//            background-image: url(data:image/png;base64,${background});
//           background-size: cover;
//           background-repeat: no-repeat;
//           background-position: center;
//           position: relative;
//         }
//           body::before {
//           content: '';
//           position: absolute;
//           top: 0;
//           left: 0;
//           right: 0;
//           bottom: 0;
//           background: rgba(255, 255, 255, 0.95);
//           z-index: -1;
//         }
        
//         .header {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 30px;
//           position: relative;
//         }
        
//         .company-info {
//           text-align: left;
//         }
        
//         .company-name {
//           font-size: 20px;
//           font-weight: bold;
//           margin-bottom: 5px;
//         }
        
//         .invoice-date {
//           text-align: right;
//         }
        
//         .customer-info {
//           margin-bottom: 30px;
//         }
        
//         .invoice-table {
//           width: 100%;
//           border-collapse: collapse;
//           margin-bottom: 30px;
//         }
        
//         .invoice-table th, .invoice-table td {
//           border: 1px solid #ddd;
//           padding: 8px;
//           text-align: left;
//         }
        
//         .invoice-table th {
//           background-color: #f8f9fa;
//         }
        
//         .amount-section {
//           width: 300px;
//           margin-left: auto;
//         }
        
//         .amount-row {
//           display: flex;
//           justify-content: space-between;
//           padding: 5px 0;
//         }
//       </style>
//     </head>
//     <body>
//       <div class="header">
//         <div class="company-info">
//           <div class="company-name">APT GLOBAL Fincon Private Limited</div>
//           <div>GSTIN: 27AAYCA8735H1ZY</div>
//           <div>301, floreeat CHS, Nr Bhawans College,</div>
//           <div>Andheri West, Mumbai 400058, India</div>
//           <div>Mobile: +9199999999</div>
//           <div>Email: ezyfilingtechnology@gmail.com</div>
//           <div>Website: ezyfiling.com</div>
//         </div>
//         <div class="invoice-date">
//           <div>Date: ${new Date(data.payment.createdAt).toLocaleDateString('en-IN')}</div>
//         </div>
//       </div>

//       <div class="customer-info">
//         <div><strong>To,</strong></div>
//         <div>${data.customerDetails.name}</div>
//         <div>Phone: ${data.customerDetails.phone}</div>
//         <div>Email: ${data.customerDetails.email}</div>
//       </div>

//       <table class="invoice-table">
//         <thead>
//           <tr>
//             <th>Description</th>
//             <th>SAC Code</th>
//             <th>Amount</th>
//           </tr>
//         </thead>
//         <tbody>
//           <tr>
//             <td>${data.serviceDetails.description}</td>
//             <td>${data.serviceDetails.sacCode}</td>
//             <td>₹${data.payment.amount}</td>
//           </tr>
//         </tbody>
//       </table>

//       <div class="amount-section">
//         <div class="amount-row">
//           <span>Sub Total:</span>
//           <span>₹${subTotal}</span>
//         </div>
//         <div class="amount-row">
//           <span>SGST @9%:</span>
//           <span>₹${sgst}</span>
//         </div>
//         <div class="amount-row">
//           <span>CGST @9%:</span>
//           <span>₹${cgst}</span>
//         </div>
//         <div class="amount-row" style="font-weight: bold; border-top: 1px solid #ddd; padding-top: 10px;">
//           <span>Total:</span>
//           <span>₹${total}</span>
//         </div>
//       </div>
//     </body>
//     </html>
//   `;
// };
import * as path from 'path';
import * as fs from 'fs';

export const generateInvoiceHTML = (data: {
  payment: any;
  serviceDetails: any;
  customerDetails: any;
}) => {
  const bgPath = path.join(process.cwd(), 'src/assets/images/invoice-bg.png');
  const background = fs.readFileSync(bgPath).toString('base64');
  
  const subTotal = data.payment.amount;
  const discountAmount = data.payment.discountAmount || 0;
  const amountAfterDiscount = subTotal - discountAmount;
  const sgst = Number((amountAfterDiscount * 0.09).toFixed(2));
  const cgst = Number((amountAfterDiscount * 0.09).toFixed(2));
  const total = Math.round(amountAfterDiscount + sgst + cgst);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * {
          box-sizing: border-box;
        }
        
        html, body {
          margin: 0;
          padding: 0;
          min-height: 100vh;
        }

        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
          background-image: url(data:image/png;base64,${background});
          background-size: cover;
          background-repeat: no-repeat;
          background-position: center;
          position: relative;
          display: flex;
          flex-direction: column;
        }

        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.95);
          z-index: 1;
        }

        .content-wrapper {
          position: relative;
          z-index: 2;
          flex: 1;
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

        .discount-row {
          color: #28a745;
          font-weight: 500;
        }
      </style>
    </head>
    <body>
      <div class="content-wrapper">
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
          ${data.payment.discountAmount ? `
            <div class="amount-row discount-row">
              <span>Discount${data.payment.coupon ? ' (Coupon Applied)' : ''}:</span>
              <span>-₹${discountAmount}</span>
            </div>
            <div class="amount-row">
              <span>Amount after discount:</span>
              <span>₹${amountAfterDiscount}</span>
            </div>
          ` : ''}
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
      </div>
    </body>
    </html>
  `;
};


