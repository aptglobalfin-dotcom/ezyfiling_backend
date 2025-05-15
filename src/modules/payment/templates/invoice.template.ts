import ejs from 'ejs';
import { CONSTANTS } from '../../../utils/format/format.plan.name';
import { IPayment } from '../interfaces/payment.interface';
import path from 'path';

export const generateInvoiceHTML = async (data: {
  payment: IPayment;
  serviceDetails: IPayment['planId'];
  customerDetails: {
    name: string;
    phone: string;
    email: string;
    address:string;
    state:string;
    country:string;
  };
}) => {
  const backgroundImage =
    'https://aptglobal-s3.s3.ap-south-1.amazonaws.com/uploads/temp/1746438022279-1741759729095-invoice-bg.png';

  const invoiceNumber = data.payment.invoiceNo;
  const subTotal = data.payment.amount || 0;
  const discountAmount = data.payment.discountAmount || 0;
  const taxNumber = data.payment?.taxDetails?.taxNumber;
  const companyAddress=data.payment?.taxDetails?.companyAddress;
  const companyName = data.payment?.taxDetails?.companyName;
  const state=data.customerDetails?.state?.toLowerCase();

 // Create a modified customerDetails object based on tax details availability
 let billToDetails;
  
 if (data.payment?.taxDetails && (companyName || companyAddress)) {
   billToDetails = {
     name: companyName || data.customerDetails.name,
     address: companyAddress || data.customerDetails.address,
     state: data.customerDetails?.state,
     country: data.customerDetails?.country,
     usingTaxDetails: true
   };
 } else {
   billToDetails = {
     ...data.customerDetails,
     usingTaxDetails: false
   };
 }

  let isMaharashtra = false;

  let igst = 0;
  let cgst = 0;
  let sgst = 0;
  if (taxNumber) {
    if (taxNumber.startsWith('27')) {
      isMaharashtra = true;
      cgst = data.payment.totalTaxAmount / 2;
      sgst = data.payment.totalTaxAmount/ 2;
    } else {
      igst = data.payment.totalTaxAmount;
    }
  } else if (state) {
    if (state === 'maharashtra') {
      isMaharashtra = true;
      cgst = data.payment.totalTaxAmount / 2;
      sgst = data.payment.totalTaxAmount/ 2;
    } else {
      igst = data.payment.totalTaxAmount;
    }
  } else {
    igst = data.payment.totalTaxAmount;
  }

  // const isMaharashtra = data?.payment?.taxDetails?.taxNumber?.startsWith('27');

  // let igst = 0;
  // let cgst = 0;
  // let sgst = 0;

  // if (isMaharashtra) {
  //   // For Maharashtra, divide the total tax amount equally between CGST and SGST
  //   cgst = data.payment.totalTaxAmount / 2;
  //   sgst = data.payment.totalTaxAmount / 2;
  // } else {
  //   // For other states, the entire tax amount is IGST
  //   igst = data.payment.totalTaxAmount;
  // }

  const total = data.payment.finalPrice;
  const plan = data.serviceDetails;
  const planName = plan?.name || 'Service Plan';
  const planPrice = plan?.price || subTotal;
  const sacCode = plan?.sacCode || 'N/A';
  const features = plan?.features || [];
  const amountInWords = numberToWords(total);

  const templatePath = path.join(
    process.cwd(),
    'src',
    'templates',
    'invoice',
    'invoice.ejs',
  );

  return await ejs.renderFile(templatePath, {
    backgroundImage,
    invoiceNumber,
    invoiceDate: new Date(data.payment.createdAt || Date.now())
      .toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
      .replace(' ', '-'),
    customerDetails: billToDetails,
    taxNumber,
    isMaharashtra,
    subTotal,
    discountAmount,
    igst: igst.toFixed(2),
    cgst: cgst.toFixed(2),
    sgst: sgst.toFixed(2),
    total: total.toFixed(2),
    planName: CONSTANTS[planName],
    planPrice,
    sacCode,
    features,
    payment: data.payment,
    amountInWords,
  });
};

const numberToWords = (num: number): string => {
  const units = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
  ];
  const teens = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    'Ten',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  const convert = (n: number): string => {
    if (n === 0) return '';
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + ' ' + convert(n % 10);
    if (n < 1000)
      return units[Math.floor(n / 100)] + ' Hundred ' + convert(n % 100);
    if (n < 100000)
      return convert(Math.floor(n / 1000)) + ' Thousand ' + convert(n % 1000);
    if (n < 10000000)
      return convert(Math.floor(n / 100000)) + ' Lakh ' + convert(n % 100000);
    return (
      convert(Math.floor(n / 10000000)) + ' Crore ' + convert(n % 10000000)
    );
  };

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  let words = convert(integerPart) + ' Rupees';
  if (decimalPart > 0) {
    words += ' and ' + convert(decimalPart) + ' Paise';
  }
  return words + ' Only';
};
