import { DocumentInputType, PlanName } from '../enums';
export const ITR_FILING_COMMON_DOCUMENTS = [
  {
    name: 'PAN Card',
    inputType: DocumentInputType.FILE,
    description: 'Upload scanned copy of PAN card',
  },
  {
    name: 'Aadhaar Card',
    inputType: DocumentInputType.FILE,
    description: 'Upload scanned copy of Aadhaar card',
  },
  {
    name: 'Passport',
    inputType: DocumentInputType.FILE,
    description: 'Upload scanned copy of Passport',
  },
  {
    name: 'Mobile Number',
    inputType: DocumentInputType.TEXT,
    description: 'Enter your registered mobile number',
  },
  {
    name: 'Email Address',
    inputType: DocumentInputType.TEXT,
    description: 'Enter your registered email address',
  },
  {
    name: 'All Bank Account Statements',
    inputType: DocumentInputType.FILE,
    description: 'Upload all bank account statements',
  },
  {
    name: 'Form 16',
    inputType: DocumentInputType.FILE,
    description: 'Upload Form 16 from employer',
  },
  {
    name: 'Rent Agreement',
    inputType: DocumentInputType.FILE,
    description: 'Upload rent agreement (if applicable)',
  },
  {
    name: 'FD Interest Certificate',
    inputType: DocumentInputType.FILE,
    description: 'Upload Fixed Deposit interest certificate',
  },
  {
    name: "Child's Income Details",
    inputType: DocumentInputType.FILE,
    description: 'Upload details of child income (if applicable)',
  },
  {
    name: 'Dividend Receipts',
    inputType: DocumentInputType.FILE,
    description: 'Upload dividend receipts',
  },
  {
    name: 'LIC Receipts',
    inputType: DocumentInputType.FILE,
    description: 'Upload LIC premium receipts',
  },
  {
    name: 'Mediclaim Receipts',
    inputType: DocumentInputType.FILE,
    description: 'Upload mediclaim premium receipts',
  },
  {
    name: 'School Receipts',
    inputType: DocumentInputType.FILE,
    description: 'Upload school fee receipts',
  },
  {
    name: 'Donation Receipts',
    inputType: DocumentInputType.FILE,
    description: 'Upload donation receipts',
  },
  {
    name: 'Form 10BE',
    inputType: DocumentInputType.FILE,
    description: 'Upload Form 10BE (if applicable)',
  },
  {
    name: 'PPF Account Statement',
    inputType: DocumentInputType.FILE,
    description: 'Upload PPF account statement',
  },
  {
    name: 'Housing Loan Repayment Certificate',
    inputType: DocumentInputType.FILE,
    description: 'Upload housing loan repayment certificate',
  },
];

export const PLAN_DOCUMENTS = {
  [PlanName.INCOME_BELOW_50L]: [...ITR_FILING_COMMON_DOCUMENTS],
  [PlanName.INCOME_ABOVE_50L]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {
      name: 'All Property Details',
      inputType: DocumentInputType.FILE,
      description: 'Upload all property ownership documents',
    },
    {
      name: 'Bank Deposit Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Upload all bank deposit receipts',
    },
    {
      name: 'Shares and Securities Holding Statement',
      inputType: DocumentInputType.FILE,
      description: 'Upload statement of shares and securities holdings',
    },
    {
      name: 'All Insurance Policies',
      inputType: DocumentInputType.FILE,
      description: 'Upload all insurance policy documents',
    },
    {
      name: 'Loans and Advances',
      inputType: DocumentInputType.TEXT,
      description: 'Enter details of all loans and advances',
    },
    {
      name: 'Cash in Hand',
      inputType: DocumentInputType.TEXT,
      description: 'Enter details of cash in hand',
    },
    {
      name: 'Fixed Deposit Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Upload all fixed deposit receipts',
    },
    {
      name: 'Recurring Deposit Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Upload all recurring deposit receipts',
    },
    {
      name: 'Saving Account Statement',
      inputType: DocumentInputType.FILE,
      description: 'Upload saving account statements',
    },
    {
      name: 'Current Account Statement',
      inputType: DocumentInputType.FILE,
      description: 'Upload current account statements',
    },
    {
      name: 'Movable Properties Details',
      inputType: DocumentInputType.FILE,
      description:
        'Upload details of movable properties (jewelry, vehicles, etc)',
    },
    {
      name: 'Ownership Interest in Firm/AOP',
      inputType: DocumentInputType.FILE,
      description: 'Upload documents showing ownership interest in firms/AOPs',
    },
    {
      name: 'Liabilities Related to Assets',
      inputType: DocumentInputType.FILE,
      description: 'Upload documents showing liabilities related to assets',
    },
  ],
  [PlanName.FOREIGN_INCOME_AND_ASSETS]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {
      name: 'Realised Summary of Foreign Broker',
      inputType: DocumentInputType.FILE,
      description: 'Upload realised summary from foreign broker',
    },
    {
      name: 'Activity Statement of Foreign Broker',
      inputType: DocumentInputType.FILE,
      description: 'Upload activity statement from foreign broker',
    },
    {
      name: 'Dividend Receipts of Foreign Companies',
      inputType: DocumentInputType.FILE,
      description: 'Upload dividend receipts from foreign companies',
    },
    {
      name: 'Withholding Tax Deduction Certificate',
      inputType: DocumentInputType.FILE,
      description: 'Upload withholding tax deduction certificate',
    },
    {
      name: 'Foreign Bank Account Statements',
      inputType: DocumentInputType.FILE,
      description: 'Upload all foreign bank account statements',
    },
    {
      name: 'Foreign Immovable Property Details',
      inputType: DocumentInputType.FILE,
      description: 'Upload details of foreign immovable properties',
    },
    {
      name: 'Other Investment Details in Foreign Country',
      inputType: DocumentInputType.FILE,
      description: 'Upload details of other foreign investments',
    },
    {
      name: 'Sale Deed',
      inputType: DocumentInputType.FILE,
      description: 'Upload sale deed documents',
    },
    {
      name: 'Purchase Deed',
      inputType: DocumentInputType.FILE,
      description: 'Upload purchase deed documents',
    },
    {
      name: 'Depository Account Statements',
      inputType: DocumentInputType.FILE,
      description: 'Upload depository account statements',
    },
    {
      name: 'Custodial Account Statements',
      inputType: DocumentInputType.FILE,
      description: 'Upload custodial account statements',
    },
    {
      name: 'Financial Interest in Foreign Company',
      inputType: DocumentInputType.FILE,
      description:
        'Upload documents showing financial interest in foreign companies',
    },
  ],
  [PlanName.ADVANCE_TAX_BASIC]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {
      name: 'Nature of User',
      inputType: DocumentInputType.TEXT,
      description: 'Enter the nature of user (Individual, HUF, etc.)',
    },
    {
      name: 'Residential Status',
      inputType: DocumentInputType.TEXT,
      description: 'Enter your residential status (Resident, NRI, etc.)',
    },
    {
      name: 'Estimated Salary',
      inputType: DocumentInputType.FILE,
      description: 'Upload document showing estimated salary income',
    },
    {
      name: 'Estimated Rent Income',
      inputType: DocumentInputType.FILE,
      description: 'Upload document showing estimated rent income',
    },
    {
      name: 'Estimated Other Income',
      inputType: DocumentInputType.FILE,
      description: 'Upload document showing estimated other income',
    },
    {
      name: 'Advance Tax Paid Challans',
      inputType: DocumentInputType.FILE,
      description: 'Upload all advance tax payment challans',
    },
    {
      name: 'TDS Certificates',
      inputType: DocumentInputType.FILE,
      description: 'Upload all TDS certificates received',
    },
  ],
  [PlanName.ADVANCE_TAX_ADVANCED]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {
      name: 'Nature of User',
      inputType: DocumentInputType.TEXT,
      description: 'Enter the nature of user (Individual, HUF, etc.)',
    },
    {
      name: 'Residential Status',
      inputType: DocumentInputType.TEXT,
      description: 'Enter your residential status (Resident, NRI, etc.)',
    },
    {
      name: 'Estimated Earning from all Sources',
      inputType: DocumentInputType.FILE,
      description:
        'Upload document showing estimated earnings from all sources',
    },
    {
      name: 'Advance Tax Paid Challans',
      inputType: DocumentInputType.FILE,
      description: 'Upload all advance tax payment challans',
    },
    {
      name: 'TDS Certificates',
      inputType: DocumentInputType.FILE,
      description: 'Upload all TDS certificates received',
    },
  ],
  [PlanName.COMPANY_FORMATION]: [
    {
      inputType: DocumentInputType.FILE,
      name: 'Aadhar Card',
      description: 'Aadhar card of all directors',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'PAN Card',
      description: 'PAN card of all directors',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Identity Proof',
      description: 'Identity proof of each director',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Registered Office Address',
      description: 'Proof of registered office address',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Address Proof',
      description: 'Address proof of all directors',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: 'Business of the Company',
      description: 'Nature of business activities',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: "Director's Occupation",
      description: 'Occupation of all directors',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: 'Place of Birth',
      description: 'Place of birth of all directors',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Digital Signature Certificate',
      description: 'DSC of all directors',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: 'Email ID',
      description: 'Email ID of all directors',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: 'Phone Number',
      description: 'Phone number of all directors',
    },
    {
      inputType: DocumentInputType.TEXT,
      name: 'Educational Qualifications',
      description: 'Educational qualifications of all directors',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Passport Size Photos',
      description: 'Recent passport size photos of all directors',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Authorized Signatory Details',
      description: 'Details of authorized signatory',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Bank Name',
      description: 'Bank name for account opening',
    },
    {
      inputType: DocumentInputType.FILE,
      name: 'Specimen Signature Card',
      description: 'Specimen signature card',
    },
    {
      inputType: DocumentInputType.RELEVANT,
      name: 'Capital Structure',
      description: 'Capital structure and shareholding details',
      docLink:
        'https://storage.googleapis.com/apt-bkt/uploads/temp/1738997511630-List_of_Directors.xlsx',
    },
    {
      inputType: DocumentInputType.RELEVANT,
      name: 'List of Directors',
      docLink:
        'https://storage.googleapis.com/apt-bkt/uploads/temp/1738997511632-Capital_Structure_and_Shareholding.xlsx',
      description: 'Complete list of directors',
    },
  ],
  // Add more plans as needed
};
