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
  [PlanName.GST_REFUND]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.GST_MODIFICATION]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.BUSINESS_GROWTH_PLANNING_AND_STRATEGIES]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.M_AND_A_AND_FUNDRAISING]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.VIRTUAL_CFO]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.SUPER_PREMIUM_PLAN]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.ADVANCE_PLAN]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.BASIC_PLAN]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.STARTUP_PLAN]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.PROFESSIONAL_CONSULTATION]: [
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
  [PlanName.INCOME_BELOW_50L]: [...ITR_FILING_COMMON_DOCUMENTS,
    {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',}],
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
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.FOREIGN_INCOME_AND_ASSETS]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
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
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ADVANCE_TAX_BASIC]: [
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
      inputType: DocumentInputType.TEXT,
      description: 'Upload document showing estimated salary income',
    },
    {
      name: 'Estimated Rent Income',
      inputType: DocumentInputType.TEXT,
      description: 'Upload document showing estimated rent income',
    },
    {
      name: 'Estimated Other Income',
      inputType: DocumentInputType.TEXT,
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
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ADVANCE_TAX_ADVANCED]: [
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
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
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
      'https://aptglobal-s3.s3.ap-south-1.amazonaws.com/uploads/temp/1746434068362-1738997511632-Capital_Structure_and_Shareholding.xlsx',
       
    },
    {
      inputType: DocumentInputType.RELEVANT,
      name: 'List of Directors',
      docLink:
      'https://aptglobal-s3.s3.ap-south-1.amazonaws.com/uploads/temp/1746434165673-1738997511630-List_of_Directors.xlsx',
      description: 'Complete list of directors',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ODI_ANNUAL_FILLING]: [
    {
      name: 'Latest Audited Financial Statement of Holding Co. and Joint Venture',
      inputType: DocumentInputType.FILE,
      description:
        'The latest audited financial statement for the holding company and its joint venture entities.',
    },
    {
      name: 'Share Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'Certificates representing the shares held by the entity or its shareholders.',
    },
    {
      name: 'Letter for Annual Performance Report',
      inputType: DocumentInputType.FILE,
      description:
        'Official letter providing the annual performance report of the company.',
    },
    {
      name: 'Foreign Inward Remittance Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'Certificates confirming foreign inward remittances received by the company.',
    },
    {
      name: 'CA Certificate for Export Revenue Realized',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate from a Chartered Accountant confirming the realization of export revenue.',
    },
    {
      name: 'Summary of JV/WOS operations in recent years',
      inputType: DocumentInputType.FILE,
      description:
        'Summary of the operations of the Joint Venture (JV) or Wholly Owned Subsidiary (WOS) in recent years.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.FDI_ANNUAL_FILLING]: [
    {
      name: "Remitter's KYC Report",
      inputType: DocumentInputType.FILE,
      description:
        'Know Your Customer (KYC) report of the remitter confirming their identity and financial status.',
    },
    {
      name: 'Valuation Report from a CA',
      inputType: DocumentInputType.FILE,
      description:
        'Valuation report from a Chartered Accountant assessing the value of assets or shares.',
    },
    {
      name: 'Certification from Practicing CS',
      inputType: DocumentInputType.FILE,
      description:
        'Certification from a Practicing Company Secretary confirming compliance with regulations.',
    },
    {
      name: 'Foreign Investment Promotion Board Approval',
      inputType: DocumentInputType.FILE,
      description:
        'Approval from the Foreign Investment Promotion Board (FIPB) for foreign investment in the company.',
    },
    {
      name: 'Debit Authorization Letter',
      inputType: DocumentInputType.FILE,
      description:
        'Letter authorizing the debit of funds from the account for the specified transaction.',
    },
    {
      name: 'Declaration - Conversion of CCPS',
      inputType: DocumentInputType.FILE,
      description:
        'Declaration regarding the conversion of Compulsorily Convertible Preference Shares (CCPS) to equity.',
    },
    {
      name: 'Declaration - Pricing Guidelines',
      inputType: DocumentInputType.FILE,
      description:
        'Declaration outlining the pricing guidelines for the issuance of securities.',
    },
    {
      name: 'Board Resolution for Allotment of Securities alongwith Allottees',
      inputType: DocumentInputType.FILE,
      description:
        'Board resolution authorizing the allotment of securities and specifying the allottees.',
    },
    {
      name: 'Reason for Delay if any',
      inputType: DocumentInputType.TEXT,
      description:
        'Explanation for any delay in the submission or completion of required processes or documentation.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ODI_FDI_REMITTANCE_FILLING]: [
    {
      name: 'Board Resolution Passed Certified Copy',
      inputType: DocumentInputType.FILE,
      description:
        'Certified copy of the board resolution passed by the company.',
    },
    {
      name: "Statutory Auditor's Certificate for Net Worth of Indian Entity",
      inputType: DocumentInputType.FILE,
      description:
        'Certificate issued by the statutory auditor confirming the net worth of the Indian entity.',
    },
    {
      name: 'Valuation Report from a CA if Acquiring Existing Company',
      inputType: DocumentInputType.FILE,
      description:
        'Valuation report prepared by a Chartered Accountant for the acquisition of an existing company.',
    },
    {
      name: 'Incorporation Certificate of Overseas Company',
      inputType: DocumentInputType.FILE,
      description:
        'Official certificate of incorporation of the overseas company involved in the transaction.',
    },
    {
      name: 'Memorandum between Indian and Overseas Entity',
      inputType: DocumentInputType.FILE,
      description:
        'Memorandum outlining the agreement between the Indian entity and the overseas company.',
    },
    {
      name: 'PAN Card of Indian Entity',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card of the Indian entity for tax purposes.',
    },
    {
      name: 'FEMA Declaration',
      inputType: DocumentInputType.FILE,
      description:
        'Declaration as per the Foreign Exchange Management Act (FEMA) requirements related to the transaction.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.FEMA_CONSULTING]: [ {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',},],
  [PlanName.ANNUAL_FILING_COMPANY]: [
    {
      name: 'Copy of Audited Financial Statement',
      inputType: DocumentInputType.FILE,
      description:
        'Copy of the company’s latest audited financial statement including balance sheet, profit and loss account, and notes to accounts.',
    },
    {
      name: 'Auditors Report',
      inputType: DocumentInputType.FILE,
      description:
        'Official report from the company’s auditors detailing their opinion on the financial statements.',
    },
    {
      name: 'Directors Report',
      inputType: DocumentInputType.FILE,
      description:
        'Report from the company’s board of directors outlining the company’s performance, future outlook, and key developments.',
    },
    {
      name: 'CSR Report (if any)',
      inputType: DocumentInputType.FILE,
      description:
        'Corporate Social Responsibility (CSR) report, if applicable, detailing the company’s CSR initiatives and compliance.',
    },
    {
      name: 'Statement of Subsidiaries in Form AOC-1 (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Statement containing the details of subsidiaries as per Form AOC-1, as per regulatory requirements (if applicable).',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ANNUAL_FILING_11_LLP]: [
    {
      name: 'Business Classification',
      inputType: DocumentInputType.TEXT,
      description:
        'Classification of the business activity the company is engaged in as per industry standards.',
    },
    {
      name: 'Principal Business Activity',
      inputType: DocumentInputType.TEXT,
      description:
        'The primary business activity that the company is engaged in, as per its objectives and operations.',
    },
    {
      name: 'Name of Designated Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Names of the designated partners in the company, responsible for the management and decision-making.',
    },
    {
      name: 'DIN of Designated Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Director Identification Number (DIN) of the designated partners, as assigned by the regulatory authorities.',
    },
    {
      name: 'Total Obligations of Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Total financial obligations or liabilities of the partners in the business as per the partnership agreement.',
    },
    {
      name: 'Total Contribution of Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'The total capital contribution made by the partners to the company or partnership.',
    },
    {
      name: 'Residential Status of Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Residential status of the partners, indicating whether they are residents or non-residents for taxation purposes.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ANNUAL_FILING_8_LLP]: [
    {
      name: 'Statement of Asset and Liabilities',
      inputType: DocumentInputType.FILE,
      description:
        'Document detailing the company’s assets and liabilities as of a specific date.',
    },
    {
      name: 'Statement of Income and Expenditure',
      inputType: DocumentInputType.FILE,
      description:
        'Statement showing the company’s income and expenditure over a certain period.',
    },
    {
      name: 'Any Charge Created / Modified / Ceased',
      inputType: DocumentInputType.TEXT,
      description:
        'Details of any charge created, modified, or ceased on the company’s assets as per legal requirements.',
    },
    {
      name: 'Contingent Liabilities (if any)',
      inputType: DocumentInputType.TEXT,
      description:
        'Details of any contingent liabilities the company may be subject to in the future.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.OTHERS_FORMS_FILING_REGULAR]: [ {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',},],
  [PlanName.WINDING_UP]: [
    {
      name: 'Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Official certificate of incorporation issued by the relevant authority, confirming the company’s legal existence.',
    },
    {
      name: 'MOA (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Memorandum of Association (MOA) of the company, if available, outlining the company’s objectives and scope of activities.',
    },
    {
      name: 'AOA (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Articles of Association (AOA) of the company, if available, detailing the rules governing the company’s internal management.',
    },
    {
      name: 'Bank Account Closure Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate issued by the bank confirming the closure of the company’s bank account.',
    },
    {
      name: 'Board Resolution for Winding Up',
      inputType: DocumentInputType.FILE,
      description:
        'Board resolution authorizing the winding-up process of the company, outlining the reasons and steps for closure.',
    },
    {
      name: 'Statement of Accounts certified by CA',
      inputType: DocumentInputType.FILE,
      description:
        'Certified statement of accounts prepared by a Chartered Accountant, detailing the company’s financial status.',
    },
    {
      name: 'LLP Agreement (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Limited Liability Partnership (LLP) agreement, if applicable, outlining the roles and responsibilities of the partners in the LLP.',
    },
    {
      name: 'PAN Card of All Partners (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card of all partners, if applicable, for identification and taxation purposes.',
    },
    {
      name: 'Aadhar Card of All Partners (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Aadhar card of all partners, if available, for verification and identification purposes.',
    },
    {
      name: 'Acknowledgement of Latest ITR Filed (If any)',
      inputType: DocumentInputType.FILE,
      description:
        'Acknowledgement receipt for the latest Income Tax Return (ITR) filed by the company or its partners.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.ANY_LEGAL_CONSULTING_FOR_ROC]: [ {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',},],
  [PlanName.LLP_FORMATION]: [
    {
      name: '2 Names for the proposed LLP',
      inputType: DocumentInputType.TEXT,
      description:
        'Two proposed names for the Limited Liability Partnership (LLP), for approval as per legal requirements.',
    },
    {
      name: 'Main Business',
      inputType: DocumentInputType.TEXT,
      description:
        'The primary business activity of the proposed LLP, describing the main area of operations.',
    },
    {
      name: 'Name of Designated Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'The names of the designated partners who will be responsible for the management and decision-making of the LLP.',
    },
    {
      name: 'DIN of each partner',
      inputType: DocumentInputType.TEXT,
      description:
        'Director Identification Number (DIN) of each partner, required for legal identification under LLP rules.',
    },
    {
      name: 'DSC of each partner',
      inputType: DocumentInputType.TEXT,
      description:
        'Digital Signature Certificate (DSC) of each partner, required for the electronic filing of documents.',
    },
    {
      name: 'Amount of Contribution of all partners',
      inputType: DocumentInputType.TEXT,
      description:
        'The total amount of capital contribution made by all the partners in the LLP.',
    },
    {
      name: 'Profit sharing ratio',
      inputType: DocumentInputType.TEXT,
      description:
        'The ratio in which profits and losses will be shared among the partners in the LLP.',
    },
    {
      name: 'Proof of office address',
      inputType: DocumentInputType.FILE,
      description:
        'Official document verifying the office address of the LLP, such as a utility bill or lease agreement.',
    },
    {
      name: 'Passport Size Photographs',
      inputType: DocumentInputType.FILE,
      description:
        'Recent passport size photographs of all partners for identification purposes.',
    },
    {
      name: 'PAN Card of All Partner',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card of each partner for tax identification.',
    },
    {
      name: 'Aadhar Card of All Partner',
      inputType: DocumentInputType.FILE,
      description:
        'Aadhar card of all partners for identity verification and address proof.',
    },
    {
      name: 'Identity Proof of all partners',
      inputType: DocumentInputType.FILE,
      description:
        'Official identity proof (such as passport, voter ID, etc.) of all partners.',
    },
    {
      name: 'Address Proof of all partner',
      inputType: DocumentInputType.FILE,
      description:
        'Official address proof (such as utility bills, bank statements, etc.) of all partners.',
    },
    {
      name: 'Educational Qualifications of All Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Details of the educational qualifications of all partners in the LLP.',
    },
    {
      name: 'Partners Occupation',
      inputType: DocumentInputType.TEXT,
      description:
        'Occupation details of all the partners involved in the LLP.',
    },
    {
      name: 'Email ID of All Partner',
      inputType: DocumentInputType.TEXT,
      description: 'The email IDs of all partners for communication purposes.',
    },
    {
      name: 'Mobile No. of All Partner',
      inputType: DocumentInputType.TEXT,
      description:
        'The mobile phone numbers of all partners for contact and communication.',
    },
    {
      name: 'Place of Birth of All Partners',
      inputType: DocumentInputType.TEXT,
      description:
        'Place of birth of all partners for identity and demographic verification.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.STARTUP_INDIA]: [
    {
      name: 'Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Official certificate confirming the incorporation of the company, issued by the relevant authorities.',
    },
    {
      name: 'Business Address Proof',
      inputType: DocumentInputType.FILE,
      description:
        'Proof of the business address, such as a utility bill, lease agreement, or property tax receipt.',
    },
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for tax identification purposes of the company or its directors/partners.',
    },
    {
      name: 'KYC Details of Directors / Partners',
      inputType: DocumentInputType.FILE,
      description:
        'Know Your Customer (KYC) documents of the company’s directors or partners, verifying their identity and address.',
    },
    {
      name: 'Bank Account details of the Company',
      inputType: DocumentInputType.FILE,
      description:
        'Document or statement providing the company’s bank account details for verification purposes.',
    },
    {
      name: 'MOA of the Company',
      inputType: DocumentInputType.FILE,
      description:
        'Memorandum of Association (MOA) of the company outlining its objectives, powers, and the scope of operations.',
    },
    {
      name: 'Resolution for Startup Company Registration',
      inputType: DocumentInputType.FILE,
      description:
        'Board resolution authorizing the registration of the company as a startup under the relevant government schemes.',
    },
    {
      name: 'Product Information',
      inputType: DocumentInputType.FILE,
      description:
        'Detailed description or documentation regarding the company’s product offerings and their features.',
    },
    {
      name: 'Revenue Model Information',
      inputType: DocumentInputType.FILE,
      description:
        'Document explaining the revenue model of the company, including pricing strategies, sources of income, and business strategy.',
    },
    {
      name: 'Website or Pitch Deck',
      inputType: DocumentInputType.FILE,
      description:
        'Link to the company’s website or a pitch deck presenting the company’s business plan and future prospects.',
    },
    {
      name: 'Details of Patents / Trademarks',
      inputType: DocumentInputType.FILE,
      description:
        'Documents providing information on any patents, trademarks, or intellectual property owned by the company.',
    },
    {
      name: 'Lists of Awards / Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'List or documentation of any awards, certifications, or recognitions the company or its products have received.',
    },
    {
      name: 'Funding Proof (if any)',
      inputType: DocumentInputType.FILE,
      description:
        'Proof of funding or investments raised by the company, including venture capital, loans, or other sources of capital.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.PTRC_PTEC_REGISTRATION]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Aadhar card for identity and address verification.',
    },
    {
      name: 'If Firms - KYC of Partners',
      inputType: DocumentInputType.FILE,
      description:
        'Know Your Customer (KYC) documents of the partners in the firm for identity verification.',
    },
    {
      name: 'If Company - KYC of Directors',
      inputType: DocumentInputType.FILE,
      description:
        'Know Your Customer (KYC) documents of the directors in the company for identity verification.',
    },
    {
      name: 'If Firms - Partnership Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Partnership Deed document outlining the agreement between partners in a firm.',
    },
    {
      name: 'If LLP - LLP Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Limited Liability Partnership (LLP) Deed outlining the partnership agreement among LLP partners.',
    },
    {
      name: 'If Company / LLP - Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate of incorporation for the company or LLP, confirming its legal existence.',
    },
    {
      name: 'Latest Electricity Bill',
      inputType: DocumentInputType.FILE,
      description:
        'Latest electricity bill as proof of the business or office address.',
    },
    {
      name: 'Photograph of all Partners',
      inputType: DocumentInputType.FILE,
      description:
        'Passport-sized photographs of all the partners for identification purposes.',
    },
    {
      name: 'Signature of all Partners',
      inputType: DocumentInputType.FILE,
      description:
        'Signed documents or signatures of all partners for verification.',
    },
    {
      name: 'Cancelled Cheque',
      inputType: DocumentInputType.FILE,
      description:
        'Cancelled cheque to verify the business bank account details.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.PARTNERSHIP_FIRM_REGISTRATION]: [
    {
      name: 'Partnership Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Official document outlining the partnership agreement between partners in the firm.',
    },
    {
      name: 'Vernacular Translation of Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Official translation of the partnership deed into the local vernacular language for legal or official use.',
    },
    {
      name: 'Authority letter',
      inputType: DocumentInputType.FILE,
      description:
        'Letter granting authority to a person to act on behalf of the partners or company for specific legal or business actions.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.MSME_UDYAM_REGISTRATION]: [
    {
      name: 'Aadhar Card of Owner / Authorized Signatory',
      inputType: DocumentInputType.FILE,
      description:
        'Aadhar card of the owner or authorized signatory for identity and address verification.',
    },
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'GST Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Goods and Services Tax (GST) certificate for tax registration and compliance.',
    },
    {
      name: 'Business Address Proof',
      inputType: DocumentInputType.FILE,
      description:
        'Proof of the business address, such as a utility bill, lease agreement, or property tax receipt.',
    },
    {
      name: 'Bank Account of Business',
      inputType: DocumentInputType.FILE,
      description:
        'Document or statement providing the business bank account details for verification purposes.',
    },
    {
      name: 'Partnership Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Partnership deed outlining the terms and conditions of the partnership agreement.',
    },
    {
      name: 'MOA',
      inputType: DocumentInputType.FILE,
      description:
        'Memorandum of Association (MOA) detailing the company’s objectives and scope of operations.',
    },
    {
      name: 'AOA',
      inputType: DocumentInputType.FILE,
      description:
        'Articles of Association (AOA) outlining the rules and regulations for the company’s management and governance.',
    },
    {
      name: 'Latest ITR',
      inputType: DocumentInputType.FILE,
      description:
        'Latest Income Tax Return (ITR) filing for the company or LLP, showing the tax records.',
    },
    {
      name: 'Latest Financials',
      inputType: DocumentInputType.FILE,
      description:
        'Latest financial statements of the business, including profit and loss, balance sheet, and cash flow statement.',
    },
    {
      name: 'Incorporation Certificate of Company / LLP',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate of incorporation for the company or LLP confirming its legal existence.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.IMPORT_EXPORT_CODE]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'Address Proof',
      inputType: DocumentInputType.FILE,
      description:
        'Proof of address, such as a utility bill, lease agreement, or property tax receipt.',
    },
    {
      name: 'Cancelled Cheque',
      inputType: DocumentInputType.FILE,
      description:
        'Cancelled cheque to verify the business or personal bank account details.',
    },
    {
      name: 'Passport Size Photograph',
      inputType: DocumentInputType.FILE,
      description:
        'Passport-sized photograph of the applicant or authorized signatory for identification.',
    },
    {
      name: 'If Firm - Partnership Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Partnership deed outlining the terms and conditions of the partnership agreement, if it is a firm.',
    },
    {
      name: 'If LLP - Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate of incorporation for an LLP confirming its legal existence.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.OFFICE_SETUP]: [ {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',},],
  [PlanName.GIFT_CITY_STRUCTURING]: [ {  name: 'Other documents',
    inputType: DocumentInputType.FILE,
    description: 'Upload if you have any other document',},],
  [PlanName.BUSINESS_REGULAR]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Aadhar card for identity and address verification.',
    },
    {
      name: 'Passport',
      inputType: DocumentInputType.FILE,
      description: 'Passport for identification and travel purposes.',
    },
    {
      name: 'Mobile',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication and contact.',
    },
    {
      name: 'All Bank Account Statement',
      inputType: DocumentInputType.FILE,
      description:
        'Bank account statements for the required period to verify financial activity.',
    },
    {
      name: 'Form 16',
      inputType: DocumentInputType.FILE,
      description:
        'Form 16 issued by the employer for income tax verification.',
    },
    {
      name: 'Rent Agreement',
      inputType: DocumentInputType.FILE,
      description: 'Rent agreement for verification of residence address.',
    },
    {
      name: 'FD Interest Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Fixed Deposit interest certificate for income verification.',
    },
    {
      name: "Child's Income Specify",
      inputType: DocumentInputType.TEXT,
      description:
        'Income details of the child (if applicable) for income tax or financial purposes.',
    },
    {
      name: 'Dividend Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Receipts for dividends received from investments for income verification.',
    },
    {
      name: 'LIC Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Life Insurance Corporation (LIC) receipts for premium payments or policy-related transactions.',
    },
    {
      name: 'Mediclaim Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Receipts for medical insurance (Mediclaim) premiums paid.',
    },
    {
      name: 'School Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Receipts for school fees or educational expenses.',
    },
    {
      name: 'Donation Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Receipts for donations made to charitable organizations for tax purposes.',
    },
    {
      name: 'Form 10BE',
      inputType: DocumentInputType.FILE,
      description:
        'Form 10BE for claiming benefits under section 80G of the Income Tax Act.',
    },
    {
      name: 'PPF Account Statement',
      inputType: DocumentInputType.FILE,
      description:
        'Public Provident Fund (PPF) account statement for financial and tax verification.',
    },
    {
      name: 'Housing Loan Repayment Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate for housing loan repayment for tax and financial purposes.',
    },
    {
      name: 'Balance Sheet',
      inputType: DocumentInputType.FILE,
      description:
        'Balance sheet detailing the financial position of the individual or entity.',
    },
    {
      name: 'Profit and Loss Account',
      inputType: DocumentInputType.FILE,
      description:
        'Profit and Loss (P&L) account for verifying the income and expenses.',
    },
    {
      name: 'Final Trial Balance',
      inputType: DocumentInputType.FILE,
      description:
        'Final trial balance showing the balances of all ledger accounts.',
    },
    {
      name: 'F & O Trading Report',
      inputType: DocumentInputType.FILE,
      description: 'Report on Futures and Options (F&O) trading activities.',
    },
    {
      name: 'Intraday Trading Report',
      inputType: DocumentInputType.FILE,
      description:
        'Report on intraday stock trading activities for tax or financial verification.',
    },
    {
      name: 'Crypto Trading Report',
      inputType: DocumentInputType.FILE,
      description:
        'Report on cryptocurrency trading activities for income and tax verification.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.BUSINESS_BASIC]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Aadhar card for identity and address verification.',
    },
    {
      name: 'Passport',
      inputType: DocumentInputType.FILE,
      description: 'Passport for identification and travel purposes.',
    },
    {
      name: 'Mobile',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication and contact.',
    },
    {
      name: 'All Bank Account Statement',
      inputType: DocumentInputType.FILE,
      description:
        'Bank account statements for the required period to verify financial activity.',
    },
    {
      name: 'Form 16',
      inputType: DocumentInputType.FILE,
      description:
        'Form 16 issued by the employer for income tax verification.',
    },
    {
      name: 'Rent Agreement',
      inputType: DocumentInputType.FILE,
      description: 'Rent agreement for verification of residence address.',
    },
    {
      name: 'FD Interest Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Fixed Deposit interest certificate for income verification.',
    },
    {
      name: "Child's Income Specify",
      inputType: DocumentInputType.TEXT,
      description:
        'Income details of the child (if applicable) for income tax or financial purposes.',
    },
    {
      name: 'Gross Cash Receipts',
      inputType: DocumentInputType.TEXT,
      description:
        'Details of all gross cash receipts for financial and tax verification.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.CAPITAL_GAINS]: [
    ...ITR_FILING_COMMON_DOCUMENTS,
    {
      name: 'Capital Gain Reports',
      inputType: DocumentInputType.FILE,
      description:
        'Reports detailing capital gains for tax purposes, including sales of investments, property, etc.',
    },
    {
      name: 'Mutual Fund P&L Reports',
      inputType: DocumentInputType.FILE,
      description:
        'Profit and Loss reports for mutual fund investments, detailing returns and gains.',
    },
    {
      name: 'Property Sale Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Deed for the sale of property, proving the transfer of ownership of real estate.',
    },
    {
      name: 'Original Purchase Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Original document showing the purchase of property, used to establish ownership and valuation.',
    },
    {
      name: 'Other Assets Sold Details (Eg. Jewellery, Paintings)',
      inputType: DocumentInputType.FILE,
      description:
        'Details of any other assets sold, such as jewelry, artwork, or antiques, for tax and financial record-keeping.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.NRI_PREMIUM]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description:
        'Permanent Account Number (PAN) card for identity and tax purposes.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Aadhar card for identity and address verification.',
    },
    {
      name: 'Passport',
      inputType: DocumentInputType.FILE,
      description: 'Passport for identification and travel purposes.',
    },
    {
      name: 'Mobile Number',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact and verification purposes.',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication and correspondence.',
    },
    {
      name: 'NRO Bank Statements',
      inputType: DocumentInputType.FILE,
      description:
        'Bank statements for Non-Resident Ordinary (NRO) accounts, showing financial transactions.',
    },
    {
      name: 'NRE Bank Statements',
      inputType: DocumentInputType.FILE,
      description:
        'Bank statements for Non-Resident External (NRE) accounts, showing financial transactions.',
    },
    {
      name: 'Form 16',
      inputType: DocumentInputType.FILE,
      description:
        'Form 16 issued by the employer for income tax verification, detailing salary and tax deductions.',
    },
    {
      name: 'Rent Agreement',
      inputType: DocumentInputType.FILE,
      description: 'Rent agreement for verification of residence address.',
    },
    {
      name: 'FD Interest Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'Fixed Deposit interest certificates for income verification.',
    },
    {
      name: 'Dividend Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Receipts for dividends received from investments for income verification.',
    },
    {
      name: 'LIC Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Life Insurance Corporation (LIC) receipts for premium payments or policy-related transactions.',
    },
    {
      name: 'Mediclaim Receipts',
      inputType: DocumentInputType.FILE,
      description: 'Receipts for medical insurance (Mediclaim) premiums paid.',
    },
    {
      name: 'School Fees Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Receipts for school fees or educational expenses for verification purposes.',
    },
    {
      name: 'Donation Receipts',
      inputType: DocumentInputType.FILE,
      description:
        'Receipts for donations made to charitable organizations, used for tax deduction purposes.',
    },
    {
      name: 'Form 10BE',
      inputType: DocumentInputType.FILE,
      description:
        'Form 10BE for claiming benefits under section 80G of the Income Tax Act, used for charitable donations.',
    },
    {
      name: 'Housing Loan Repayment Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate for housing loan repayment for tax and financial purposes.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.TDS_BASIC]: [
    {
      name: 'TAN Card of Deductor',
      inputType: DocumentInputType.FILE,
      description:
        'Tax Deduction and Collection Account Number (TAN) card for deductor verification.',
    },
    {
      name: "Authorised Person's PAN Card",
      inputType: DocumentInputType.FILE,
      description:
        'PAN card of the authorized person for identification and verification.',
    },
    {
      name: 'Mobile No.',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication purposes.',
    },
    {
      name: 'TDS Challans',
      inputType: DocumentInputType.FILE,
      description:
        'TDS (Tax Deducted at Source) challans for proof of tax payment.',
    },
    {
      name: 'TDS- Salary Return Draft File',
      inputType: DocumentInputType.RELEVANT,
      description: 'Draft file for TDS return related to salary payments.',
      docLink:
        'https://aptglobal-s3.s3.ap-south-1.amazonaws.com/uploads/temp/1746437695569-1739192942899-2.%20TDS%20-%20Salary%20Return%20Draft%20file%201.xlsm',
    },
    {
      name: 'TDS- Other than Salary Return Draft File',
      inputType: DocumentInputType.RELEVANT,
      description:
        'Draft file for TDS return related to other than salary payments.',
      docLink:
        'https://aptglobal-s3.s3.ap-south-1.amazonaws.com/uploads/temp/1746437587610-1739193132352-3.%20TDS%20-%20Other%20than%20Salary%20Return%20Draft%20file%201.xlsm',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.TAX_PLANNING_BASIC]: [
    {
      name: 'Nature of User',
      inputType: DocumentInputType.TEXT,
      description:
        'The nature of the user, such as individual, business, or other.',
    },
    {
      name: 'Residential Status',
      inputType: DocumentInputType.TEXT,
      description:
        'The residential status of the user, such as Resident, Non-Resident, etc.',
    },
    {
      name: 'Estimated Salary',
      inputType: DocumentInputType.TEXT,
      description: 'The estimated annual salary of the user.',
    },
    {
      name: 'Estimated Rent Income',
      inputType: DocumentInputType.TEXT,
      description:
        'The estimated rental income from properties owned by the user.',
    },
    {
      name: 'Estimated Other Income',
      inputType: DocumentInputType.TEXT,
      description:
        'Other sources of estimated income for the user, such as interest, dividends, etc.',
    },
    {
      name: 'Advance Tax Paid Challans',
      inputType: DocumentInputType.FILE,
      description:
        'Challans showing the advance tax paid by the user for the current financial year.',
    },
    {
      name: 'TDS Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'Tax Deducted at Source (TDS) certificates showing the tax deducted by the payer and paid to the government.',
    },

  ],
  [PlanName.TAX_PLANNING_ADVANCED]: [
    {
      name: 'Nature of User',
      inputType: DocumentInputType.TEXT,
      description:
        'The nature of the user, such as individual, business, or other.',
    },
    {
      name: 'Residential Status',
      inputType: DocumentInputType.TEXT,
      description:
        'The residential status of the user, such as Resident, Non-Resident, etc.',
    },
    {
      name: 'Estimated Earning from all Sources',
      inputType: DocumentInputType.FILE,
      description:
        'A file containing details of the estimated earnings from all sources, including salary, investments, etc.',
    },
    {
      name: 'Advance Tax Paid Challans',
      inputType: DocumentInputType.FILE,
      description:
        'Challans showing the advance tax paid by the user for the current financial year.',
    },
    {
      name: 'TDS Certificates',
      inputType: DocumentInputType.FILE,
      description:
        'Tax Deducted at Source (TDS) certificates showing the tax deducted by the payer and paid to the government.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.FOREIGN_REMITTANCE]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'PAN card for identification and tax purposes.',
    },
    {
      name: 'Invoice Copy',
      inputType: DocumentInputType.FILE,
      description: 'A copy of the invoice for transaction verification.',
    },
    {
      name: "Foreign Co's Bank Details",
      inputType: DocumentInputType.FILE,
      description:
        'Bank details of the foreign company for transaction processing.',
    },
    {
      name: 'Registration Certificate',
      inputType: DocumentInputType.FILE,
      description: 'The registration certificate of the company or entity.',
    },
    {
      name: 'Form 10F',
      inputType: DocumentInputType.FILE,
      description:
        'Form 10F for claiming benefits under the Double Taxation Avoidance Agreement (DTAA).',
    },
    {
      name: 'Residency Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Certificate proving the residency status of the entity or individual.',
    },
    {
      name: 'Permanent Establishment Declaration',
      inputType: DocumentInputType.FILE,
      description:
        'A declaration regarding the existence of a permanent establishment in the country for tax purposes.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.TDS_IMMOVABLE_PROPERTY]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'A valid PAN card for identity verification.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'A valid Aadhar card for identity verification.',
    },
    {
      name: 'Mobile no.',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication purposes.',
    },
    {
      name: 'Purchase Agreement',
      inputType: DocumentInputType.FILE,
      description:
        'A copy of the purchase agreement for the relevant transaction.',
    },
    {
      name: 'Allotment Letter',
      inputType: DocumentInputType.FILE,
      description:
        'The allotment letter issued for the transaction or investment.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.LOWER_TAX_DEDUCTION_CERTIFICATE]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'A valid PAN card for identity verification.',
    },
    {
      name: 'Mobile No.',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication purposes.',
    },
    {
      name: 'ITR Form of Last 3 Years',
      inputType: DocumentInputType.FILE,
      description: 'Income Tax Return (ITR) forms for the last 3 years.',
    },
    {
      name: 'Acknowledgement of Last 3 Years',
      inputType: DocumentInputType.FILE,
      description:
        'Acknowledgement receipts of the last 3 years for ITR filing.',
    },
    {
      name: 'Income Statement of Last 3 Financial Years',
      inputType: DocumentInputType.FILE,
      description: 'Income statements for the last 3 financial years.',
    },
    {
      name: 'Estimated Income Statement of Current Financial Year',
      inputType: DocumentInputType.FILE,
      description: 'Estimated income statement for the current financial year.',
    },
    {
      name: 'Audited Financial Statement of Last 3 Financial Years',
      inputType: DocumentInputType.FILE,
      description:
        'Audited financial statements for the last 3 financial years.',
    },
    {
      name: 'Audit Report of Last 3 Financial Years',
      inputType: DocumentInputType.FILE,
      description: 'Audit reports for the last 3 financial years.',
    },
    {
      name: 'Assessment Order of Last 3 Financial Years',
      inputType: DocumentInputType.FILE,
      description: 'Assessment orders for the last 3 financial years.',
    },
    {
      name: 'Estimated Profit and Loss of Current Financial Year',
      inputType: DocumentInputType.TEXT,
      description:
        'Estimated profit and loss statement for the current financial year.',
    },
    {
      name: 'Estimated Income for the Current Year',
      inputType: DocumentInputType.TEXT,
      description: 'Estimated income for the current financial year.',
    },
    {
      name: 'All Parties Tax Deduction Number',
      inputType: DocumentInputType.FILE,
      description: 'Tax Deduction Number for all relevant parties.',
    },
    {
      name: 'E-TDS Return ACK of Previous 2 Financial Year',
      inputType: DocumentInputType.FILE,
      description:
        'Acknowledgement of E-TDS returns for the previous 2 financial years.',
    },
    {
      name: 'Any other documents',
      inputType: DocumentInputType.FILE,
      description: 'Any other relevant documents.',
    },
    {
      name: 'TDS default (specify - Yes / No)',
      inputType: DocumentInputType.TEXT,
      description: 'Specify if there was any TDS default (Yes / No).',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.TAX_AUDIT]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'A valid PAN card for identity verification.',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'A valid Aadhar card for identity verification.',
    },
    {
      name: 'Mobile No.',
      inputType: DocumentInputType.TEXT,
      description: 'Mobile number for contact purposes.',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Email address for communication purposes.',
    },
    {
      name: 'GST Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'Goods and Services Tax certificate for business tax registration.',
    },
    {
      name: 'IEC Certificate',
      inputType: DocumentInputType.FILE,
      description: 'Import Export Code certificate for international trade.',
    },
    {
      name: 'MSME Udyam Certificate',
      inputType: DocumentInputType.FILE,
      description:
        'MSME Udyam Registration Certificate for Micro, Small, and Medium Enterprises.',
    },
    {
      name: 'Initial Partnership Deed',
      inputType: DocumentInputType.FILE,
      description:
        'The initial partnership deed outlining the terms of the partnership.',
    },
    {
      name: 'Supplementary Deed',
      inputType: DocumentInputType.FILE,
      description:
        'Any supplementary deed amending the initial partnership agreement.',
    },
    {
      name: 'Nature of Business/ Profession',
      inputType: DocumentInputType.TEXT,
      description:
        'A description of the business or professional activity being conducted.',
    },
    {
      name: 'Partner / Director Details',
      inputType: DocumentInputType.TEXT,
      description:
        'Details of all partners or directors involved in the entity.',
    },
    {
      name: 'Profit sharing Ratio',
      inputType: DocumentInputType.TEXT,
      description:
        'The ratio in which profits are shared among the partners or directors.',
    },
    {
      name: 'Last Year Audited or Unaudited Financials',
      inputType: DocumentInputType.FILE,
      description:
        'The financial statements (audited or unaudited) of the previous year.',
    },
    {
      name: 'TDS Returns with Acknowledgement',
      inputType: DocumentInputType.FILE,
      description:
        'Tax Deducted at Source (TDS) return filings with acknowledgement.',
    },
    {
      name: 'Supporting Workings',
      inputType: DocumentInputType.FILE,
      description:
        'Any supporting financial workings or documents for the filings.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.REPLY_TO_NOTICE_BASIC]: [
    {
      name: 'Email related to Refund Reissue',
      inputType: DocumentInputType.FILE,
      description: 'Email correspondence regarding the reissuance of a refund.',
    },
    {
      name: 'Email related to Outstanding Demand',
      inputType: DocumentInputType.FILE,
      description:
        'Email correspondence regarding outstanding demand or payment due.',
    },
    {
      name: 'Email related to E-Campaign Notice',
      inputType: DocumentInputType.FILE,
      description:
        'Email correspondence related to the notice of an e-campaign or promotional activity.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.REPLY_TO_NOTICE_ADVANCED]: [
    {
      name: 'Discrepancy in Income Tax Return filed',
      inputType: DocumentInputType.FILE,
      description:
        'Document highlighting discrepancies in the Income Tax Return filed.',
    },
    {
      name: 'Form 67 Defects',
      inputType: DocumentInputType.FILE,
      description: 'Document outlining defects in Form 67 (if applicable).',
    },
    {
      name: '26AS - AIS / TIS Mismatch',
      inputType: DocumentInputType.FILE,
      description:
        'Document showing mismatch between 26AS, AIS, or TIS details.',
    },
    {
      name: 'Email related to Refund Reissue',
      inputType: DocumentInputType.FILE,
      description: 'Email correspondence regarding the reissuance of a refund.',
    },
    {
      name: 'Email related to Outstanding Demand',
      inputType: DocumentInputType.FILE,
      description:
        'Email correspondence regarding outstanding demand or payment due.',
    },
    {
      name: 'Email related to E-Campaign Notice',
      inputType: DocumentInputType.FILE,
      description:
        'Email correspondence related to the notice of an e-campaign or promotional activity.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.REPLY_TO_NOTICE_SCRUTINY]: [
    {
      name: 'Notice u/s 143(2) for respective assessment year',
      inputType: DocumentInputType.FILE,
      description:
        'Notice issued under section 143(2) for the respective assessment year.',
    },
    {
      name: 'IF Re-Assessment - Notice u/s 148A/148 for respective assessment year',
      inputType: DocumentInputType.FILE,
      description:
        'Notice issued for re-assessment under section 148A/148 for the respective assessment year.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.APPEAL_CIT_A]: [
    {
      name: 'Assessment order passed u/s 143(3)',
      inputType: DocumentInputType.FILE,
      description:
        'Assessment order passed under section 143(3) of the Income Tax Act.',
    },
    {
      name: 'Computation sheet issued against order',
      inputType: DocumentInputType.FILE,
      description:
        'Computation sheet issued in response to the assessment order.',
    },
    {
      name: 'Demand Notice issued u/s 156',
      inputType: DocumentInputType.FILE,
      description:
        'Demand notice issued under section 156 for outstanding tax liabilities.',
    },
    {
      name: 'Submissions made against the notices issued',
      inputType: DocumentInputType.FILE,
      description:
        'Any submissions made in response to the notices issued by the tax authorities.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.APPEAL_ITAT]: [
    {
      name: 'CIT Order passed u/s 250',
      inputType: DocumentInputType.FILE,
      description:
        'CIT order passed under section 250, resolving appeals against tax assessments.',
    },
    {
      name: 'Copy of computed sheet issued against order',
      inputType: DocumentInputType.FILE,
      description:
        'Copy of the computation sheet issued in response to the CIT order.',
    },
    {
      name: 'Demand Notice issued u/s 156',
      inputType: DocumentInputType.FILE,
      description:
        'Demand notice issued under section 156 for outstanding tax liabilities.',
    },
    {
      name: 'Submissions made against the notices issued',
      inputType: DocumentInputType.FILE,
      description:
        'Any submissions made in response to the demand notices or other notices issued by the tax authorities.',
    },
    {
      name: 'Form 35',
      inputType: DocumentInputType.FILE,
      description:
        'Form 35, used for filing an appeal against the assessment order.',
    },
    {
      name: 'Statement of Facts',
      inputType: DocumentInputType.FILE,
      description:
        'Statement of facts supporting the appeal or response to the assessment.',
    },
    {
      name: 'Grounds of Appeal',
      inputType: DocumentInputType.FILE,
      description:
        'Detailed grounds of appeal outlining the reasons for contesting the tax assessment or demand.',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_REGISTRATION]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'Upload PAN card document',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Upload Aadhar card document',
    },
    {
      name: 'Mobile Number',
      inputType: DocumentInputType.TEXT,
      description: 'Enter mobile number',
    },
    {
      name: 'Email ID',
      inputType: DocumentInputType.TEXT,
      description: 'Enter email address',
    },
    {
      name: 'Partnership Deed',
      inputType: DocumentInputType.FILE,
      description: 'Upload partnership deed (if firm)',
      isRequired: false,
    },
    {
      name: 'LLP Deed',
      inputType: DocumentInputType.FILE,
      description: 'Upload LLP deed (if LLP)',
      isRequired: false,
    },
    {
      name: 'LLP Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description: 'Upload LLP incorporation certificate (if LLP)',
      isRequired: false,
    },
    {
      name: 'Incorporation Certificate',
      inputType: DocumentInputType.FILE,
      description: 'Upload incorporation certificate (if company)',
      isRequired: false,
    },
    {
      name: 'Memorandum of Associations',
      inputType: DocumentInputType.FILE,
      description: 'Upload memorandum of associations',
      isRequired: false,
    },
    {
      name: 'Articles of Associations',
      inputType: DocumentInputType.FILE,
      description: 'Upload articles of associations',
      isRequired: false,
    },
    {
      name: 'KYC of Partners/Directors',
      inputType: DocumentInputType.FILE,
      description: 'Upload KYC documents of all partners/directors',
      isRequired: false,
    },
    {
      name: 'Address Proof of Business',
      inputType: DocumentInputType.FILE,
      description: 'Upload address proof of business',
    },
    {
      name: 'Additional Place of Business Proof',
      inputType: DocumentInputType.FILE,
      description: 'Upload address proof for additional place of business',
      isRequired: false,
    },
    {
      name: 'Appointment of Authorised Signatory',
      inputType: DocumentInputType.FILE,
      description: 'Upload declaration of appointment of authorised signatory',
    },
    {
      name: 'PAN of Authorised Signatories',
      inputType: DocumentInputType.FILE,
      description: 'Upload PAN cards of all authorised signatories',
    },
    {
      name: 'Aadhar of Authorised Signatories',
      inputType: DocumentInputType.FILE,
      description: 'Upload Aadhar cards of all authorised signatories',
    },
    {
      name: 'Photographs of Authorised Signatories',
      inputType: DocumentInputType.FILE,
      description: 'Upload photographs of all authorised signatories',
    },
    {
      name: 'Resolution for Authorised Person',
      inputType: DocumentInputType.FILE,
      description: 'Upload resolution for appointing authorised person',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_CANCELLATION]: [
    {
      name: 'PAN Card',
      inputType: DocumentInputType.FILE,
      description: 'Upload PAN Card file',
    },
    {
      name: 'Aadhar Card',
      inputType: DocumentInputType.FILE,
      description: 'Upload Aadhar Card file',
    },
    {
      name: 'Reason for Cancellation',
      inputType: DocumentInputType.TEXT,
      description: 'Provide reason for cancellation',
    },
    {
      name: 'Balance Input Tax Credit of Inventory and Capital Goods',
      inputType: DocumentInputType.TEXT,
      description:
        'Enter Balance Input Tax Credit of Inventory and Capital Goods',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_NIL_RETURN]: [
    {
      name: 'Declaration for No Sales/Purchases',
      inputType: DocumentInputType.FILE,
      description:
        'Upload declaration for no sales and purchases during the month',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_RETURN_NORMAL]: [
    {
      name: 'Sales Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload sales register for the period',
    },
    {
      name: 'Purchase Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload purchase register for the period',
    },
    {
      name: 'Reverse Charge Mechanism (RCM) Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload RCM register for the period',
    },
    {
      name: 'Debit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload debit note register for the period',
    },
    {
      name: 'Credit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload credit note register for the period',
    },
    {
      name: 'Reconciliation of GSTR-2B',
      inputType: DocumentInputType.FILE,
      description: 'Upload GSTR-2B reconciliation file',
    },
    {
      name: 'Invoice details for Amendments',
      inputType: DocumentInputType.FILE,
      description: 'Upload invoice details for any amendments',
    },
    {
      name: 'GSTR1 Draft File',
      inputType: DocumentInputType.RELEVANT,
      description: 'Provide GSTR1 draft file for reference',
      docLink: 'https://example.com/gstr1-template', // Example link to template
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_LUT]: [
    {
      name: 'Previous LUT Copy',
      inputType: DocumentInputType.FILE,
      description: 'Upload copy of previous Letter of Understanding (LUT)',
    },
    {
      name: 'Witness KYC Details',
      inputType: DocumentInputType.FILE,
      description: 'Upload KYC details of 2 witnesses',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GSTR_9_9C]: [
    {
      name: 'Sales Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Sales Register file',
    },
    {
      name: 'Purchase Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Purchase Register file',
    },
    {
      name: 'Reverse Charge Mechanism (RCM) Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Reverse Charge Mechanism (RCM) Register file',
    },
    {
      name: 'Debit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Debit Note Register file',
    },
    {
      name: 'Credit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Credit Note Register file',
    },
    {
      name: 'Reconciliation of GSTR-2B',
      inputType: DocumentInputType.FILE,
      description: 'Upload Reconciliation of GSTR-2B file',
    },
    {
      name: 'Complete Signed Set of Financials',
      inputType: DocumentInputType.FILE,
      description: 'Upload Complete Signed Set of Financials file',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_RETURN_COMPOSITE]: [
    {
      name: 'Sales Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Sales Register file',
    },
    {
      name: 'Reverse Charge Mechanism (RCM) Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Reverse Charge Mechanism (RCM) Register file',
    },
    {
      name: 'Debit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Debit Note Register file',
    },
    {
      name: 'Credit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Credit Note Register file',
    },
    {
      name: 'Details for if any adjustment required',
      inputType: DocumentInputType.FILE,
      description: 'Upload file with details for any adjustment required',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},

  ],
  [PlanName.GST_ANNUAL_RETURN_COMPOSITE]: [
    {
      name: 'Sales Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Sales Register file',
    },
    {
      name: 'Purchase Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Purchase Register file',
    },
    {
      name: 'Reverse Charge Mechanism (RCM) Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Reverse Charge Mechanism (RCM) Register file',
    },
    {
      name: 'Debit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Debit Note Register file',
    },
    {
      name: 'Credit Note Register',
      inputType: DocumentInputType.FILE,
      description: 'Upload Credit Note Register file',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],
  [PlanName.GST_APPEAL]: [
    {
      name: 'Copy of Order Passed',
      inputType: DocumentInputType.FILE,
      description: 'Upload copy of the order being appealed',
    },
    {
      name: 'Submission made against Show Cause Notices',
      inputType: DocumentInputType.FILE,
      description: 'Upload submission made against show cause notices',
    },
    {
      name: 'Supporting Document already submitted',
      inputType: DocumentInputType.FILE,
      description: 'Upload supporting documents already submitted',
    },
    {  name: 'Other documents',
      inputType: DocumentInputType.FILE,
      description: 'Upload if you have any other document',},
  ],


  // Add more plans as needed
};
