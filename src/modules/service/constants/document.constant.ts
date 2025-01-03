import { DocumentType } from '../enums';

export const REQUIRED_DOCUMENTS = {
  [DocumentType.AADHAAR]: {
    name: 'Aadhaar Card',
    description: 'Valid Aadhaar card with clear photo and details',
    type: DocumentType.AADHAAR,
    isRequired: true,
  },
  [DocumentType.PAN_CARD]: {
    name: 'PAN Card',
    description: 'Valid PAN card linked with Aadhaar',
    type: DocumentType.PAN_CARD,
    isRequired: true,
  },
  [DocumentType.FORM_16]: {
    name: 'Form 16',
    description: 'Form 16 from employer for the assessment year',
    type: DocumentType.FORM_16,
    isRequired: false,
  },
  // Add more document types as needed
};
