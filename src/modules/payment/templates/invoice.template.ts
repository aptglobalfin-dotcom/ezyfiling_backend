import { formatPlanName } from '../../../utils/format/format.plan.name';
import { IPayment } from '../interfaces/payment.interface';

export const generateInvoiceHTML = (data: {
  payment: IPayment;
  serviceDetails: IPayment['planId'];
  customerDetails: {
    name: string;
    phone: string;
    email: string;
  };
}) => {
  const backgroundImage =
    'https://storage.googleapis.com/apt-bkt/uploads/temp/1741759729095-invoice-bg.png';

  const invoiceNumber = generateInvoiceNumber(data.payment);
  const subTotal = data.payment.amount || 0;
  const discountAmount = data.payment.discountAmount || 0;
  const taxNumber = data.payment?.taxDetails?.taxNumber;

  // Check if GSTIN starts with 27 (Maharashtra)
  const isMaharashtra = taxNumber?.startsWith('27');

  let igst = 0;
  let cgst = 0;
  let sgst = 0;

  if (isMaharashtra) {
    // For Maharashtra, show CGST and SGST
    cgst = data.payment.totalTaxAmount / 2;
    sgst = data.payment.totalTaxAmount / 2;
  } else {
    // For other states, show IGST
    igst = data.payment.totalTaxAmount;
  }

  const total = data.payment.finalPrice;

  // Extract plan details
  const plan = data.serviceDetails;
  const planName = plan?.name || 'Service Plan';
  const planPrice = plan?.price || subTotal;
  const sacCode = plan?.sacCode || 'N/A';
  // const description = plan?.description || 'Service Description';
  const features = plan?.features || [];

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 0;
          position: relative;
          height: 100vh; /* Ensure the body takes the full height of the page */
        }
        .background-image {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: url('${backgroundImage}');
          background-repeat: no-repeat;
          background-position: center;
          background-size: cover; /* Cover the entire page */
          opacity: 0.7; /* Increase opacity for better clarity */
          z-index: -1;
          margin: 0;
          padding: 0;
        }
        .content {
          position: relative;
          z-index: 1;
          padding: 40px 20px; /* Add 40px top/bottom and 20px left/right padding */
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
          padding: 12px; /* Increase padding for better spacing */
          text-align: left;
        }
        .invoice-table th {
          background-color: #f8f9fa;
        }
        .amount-section {
          width: 300px;
          margin-left: auto;
          padding: 20px; /* Add padding to the amount section */
          border: 1px solid #ddd; /* Add border to the amount section */
          border-radius: 8px; /* Optional: Add border radius for a rounded look */
        }
        .amount-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
        }
        .plan-details {
          margin: 20px 0;
          padding: 20px; /* Increase padding for better spacing */
          background-color: #f8f9fa;
          border-radius: 4px;
          border: 1px solid #ddd; /* Add border to the plan details section */
        }
        .features-list {
          margin: 10px 0;
          padding-left: 20px;
        }
        .features-list li {
          margin: 5px 0;
        }
        .features-list {
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="background-image"></div>
      <div class="content">
        <div class="header">
          <div class="company-info">
            <div class="company-name">Ezyfiling</div>
            <div>Invoice Number: <strong>${invoiceNumber}</strong></div>
            <div>PAN NO: AAYCA8735H</div>
            <div>GSTIN: 27AAYCA8735H1ZY</div>
            <div>Address: Everesthe Nagar Road, Malad West, Mumbai, 400057</div>
            <div>Mobile: +91 9999999999</div>
            <div>Email: support@ezyfiling.com</div>
            <div>Website: www.ezyfiling.com</div>
          </div>
          <div class="invoice-date">
            <div>Invoice Date: ${new Date(data.payment.createdAt || Date.now()).toLocaleDateString('en-IN')}</div>
          </div>
        </div>

        <div class="customer-info">
          <div><strong>Bill To:</strong></div>
          <div>${data.customerDetails.name}</div>
          <div>GSTIN: ${taxNumber || 'N/A'}</div>
          <div>Phone: ${data.customerDetails.phone}</div>
          <div>Email: ${data.customerDetails.email}</div>
        </div>

        <table class="invoice-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>SAC Code</th>
              <th>Rate</th>
              <th>Qty</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${formatPlanName(planName)}  
                <div class="features-list">
                  ${
                    features.length > 0
                      ? `
                    <h4>Features:</h4>
                    <ul class="features-list">
                      ${features.map((feature) => `<li>${feature}</li>`).join('')}
                    </ul>
                  `
                      : ''
                  }
                </div>
              </td>
              <td>${sacCode}</td>
              <td>₹${planPrice}</td>
              <td>1</td>
              <td>₹${subTotal}</td>
            </tr>
          </tbody>
        </table>

        <div class="amount-section">
          <div class="amount-row">
            <span>Sub Total:</span>
            <span>₹${subTotal}</span>
          </div>
          ${
            data.payment.coupon
              ? `
                <div class="amount-row">
                  <span>Coupon (${data.payment.coupon.code}):</span>
                  <span>-₹${discountAmount}</span>
                </div>
              `
              : ''
          }
          ${
            isMaharashtra
              ? `
                <div class="amount-row">
                  <span>CGST @9%:</span>
                  <span>₹${cgst}</span>
                </div>
                <div class="amount-row">
                  <span>SGST @9%:</span>
                  <span>₹${sgst}</span>
                </div>
              `
              : `
                <div class="amount-row">
                  <span>IGST @18%:</span>
                  <span>₹${igst}</span>
                </div>
              `
          }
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

const generateInvoiceNumber = (payment: IPayment): string => {
  const date = new Date(payment.createdAt || Date.now());
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);

  // Extract first 3 letters of service name
  const serviceCode = payment.planId?.name
    ? payment.planId.name.substring(0, 3).toUpperCase()
    : 'SRV';

  // Generate random 4-digit number
  const randomNum = Math.floor(1000 + Math.random() * 9000);

  // Format: INV-YYMMDD-SRV-XXXX
  return `INV-${year}${month}${day}-${serviceCode}-${randomNum}`;
};
