import {
  ServiceType,
  PlanGroupType,
  PlanType,
  PlanName,
  QuestionType,
  QuestionId,
  AnswerOption,
  CapitalGainsType,
  BusinessType,
  CountryIdentifier,
  PriceType,
} from '../enums';

import { DocumentType } from '../enums';

export const seedData = {
  services: [
    {
      name: ServiceType.ITR_SERVICE,
      description: 'Income Tax Return Filing Services',
      countries: [CountryIdentifier.INDIA, CountryIdentifier.UAE], // Array of supported countries
      planGroups: [
        {
          type: PlanGroupType.ITR_FILING,
          name: 'Individual ITR Filing',
          description: 'For individual tax payers',
          price: 999,
          subGroups: [
            {
              type: PlanGroupType.ITR_FILING,
              name: 'Others',
              description: 'For individual tax payers',
              features: ['Basic Filing', 'Email Support'],
              price: 999,
              questions: [
                {
                  questionId: QuestionId.RESIDENTIAL_STATUS,
                  text: 'Whether your Residential Status is RESIDENT during the financial year?',
                  type: QuestionType.SINGLE_CHOICE,
                  options: [
                    AnswerOption.YES,
                    AnswerOption.NO,
                    AnswerOption.NOT_AWARE,
                  ],
                },
                {
                  questionId: QuestionId.INCOME_ABOVE_50L,
                  text: 'Whether your income exceeds INR 50 Lacs during the financial year?',
                  type: QuestionType.YES_NO,
                  options: [AnswerOption.YES, AnswerOption.NO],
                },
                {
                  questionId: QuestionId.INCOME_SOURCES,
                  text: 'Whether you have income from following sources?',
                  type: QuestionType.GROUP,
                  questions: [
                    {
                      questionId: QuestionId.INCOME_SALARY,
                      text: 'Salary / Pension Income (Single or Multiple)',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_RENTAL,
                      text: 'Rent Income from House Property',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_BUSINESS,
                      text: 'Having Business or Profession Income',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                      hasSubGroup: true,
                      subGroup: {
                        type: QuestionType.SINGLE_CHOICE,
                        options: Object.values(BusinessType),
                      },
                    },
                    {
                      questionId: QuestionId.INCOME_CAPITAL_GAINS,
                      text: 'Capital Gains Income if any',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                      hasSubGroup: true,
                      subGroup: {
                        type: QuestionType.SINGLE_CHOICE,
                        options: Object.values(CapitalGainsType),
                      },
                    },
                    {
                      questionId: QuestionId.INCOME_OTHER,
                      text: 'Any Other Income not covered above',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_FOREIGN,
                      text: 'Any Income from Foreign Sources',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                  ],
                },
              ],
     
              plans: [
                {
                       name: PlanName.BUSINESS_REGULAR,
                       type: PlanType.COMPLEX,
                       description: 'Business Regular Filing',
                       price: 4999,
                       priceType: PriceType.LUMPSUM,
                       features: [
                         'Comprehensive Business Filing',
                         '24/7 Support',
                         'Expert Business Tax Advice',
                       ],
                       icon: 'business-regular-icon.svg',
                       logic: `${QuestionId.INCOME_BUSINESS}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.AADHAAR,
                         DocumentType.PAN_CARD,
                         DocumentType.BUSINESS_REGISTRATION,
                         DocumentType.BANK_STATEMENT,
                       ],
                     },
                     {
                       name: PlanName.BUSINESS_BASIC,
                       type: PlanType.SIMPLE,
                       description: 'Business Basic Filing',
                       price: 2999,
                       priceType: PriceType.FIXED,
                       features: ['Basic Business Filing', 'Email Support'],
                       icon: 'business-basic-icon.svg',
                       logic: `${QuestionId.INCOME_BUSINESS}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.AADHAAR,
                         DocumentType.PAN_CARD,
                         DocumentType.BUSINESS_REGISTRATION,
                       ],
                     },
                     {
                       name: PlanName.FOREIGN_INCOME_AND_ASSETS,
                       type: PlanType.COMPLEX,
                       description: 'Complex ITR Filing with Foreign Income',
                       price: 3499,
                       priceType: PriceType.NON_FIXED,
                       features: [
                         'Comprehensive Filing',
                         'Dedicated Support',
                         'Foreign Income Taxation Advice',
                       ],
                       icon: 'complex-icon.svg',
                       logic: `${QuestionId.INCOME_FOREIGN}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.PASSPORT,
                         DocumentType.PAN_CARD,
                         DocumentType.BANK_STATEMENT,
                         DocumentType.FORM_16,
                       ],
                     },        {
                       name: PlanName.CAPITAL_GAINS,
                       type: PlanType.COMPLEX,
                       description:
                         'Complex ITR Filing (Salary, House Property, Other Income, Capital Gains)',
                       price: 2499,
                       priceType: PriceType.NON_FIXED,
                       features: [
                         'Comprehensive Filing for Multiple Income Sources',
                         'Tax Advice for Capital Gains & Other Income',
                         'Email and Call Support',
                       ],
                       icon: 'complex-icon.svg',
                       logic: `${QuestionId.INCOME_CAPITAL_GAINS}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.AADHAAR,
                         DocumentType.PAN_CARD,
                         DocumentType.PROPERTY_PAPERS,
                         DocumentType.BANK_STATEMENT,
                       ],
                     },
     
                     {
                       name: PlanName.INCOME_BELOW_50L,
                       type: PlanType.SIMPLE,
                       description: 'Basic ITR Filing',
                       price: 999,
                       priceType: PriceType.FIXED,
                       features: ['Basic Filing', 'Email Support'],
                       icon: 'basic-icon.svg',
                       logic:  `${QuestionId.INCOME_ABOVE_50L}:${AnswerOption.NO},${QuestionId.INCOME_SALARY}:${AnswerOption.YES}|${QuestionId.INCOME_RENTAL}:${AnswerOption.YES}|${QuestionId.INCOME_OTHER}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.AADHAAR,
                         DocumentType.PAN_CARD,
                         DocumentType.FORM_16,
                       ],
                     },
                     {
                       name: PlanName.INCOME_ABOVE_50L,
                       type: PlanType.SIMPLE,
                       description: 'Premium ITR Filing',
                       price: 1999,
                       priceType: PriceType.FIXED,
                       features: [
                         'Advanced Filing',
                         '24/7 Support',
                         'Tax Saving Advice',
                       ],
                       icon: 'premium-icon.svg',
                       logic:  `${QuestionId.INCOME_ABOVE_50L}:${AnswerOption.YES},${QuestionId.INCOME_SALARY}:${AnswerOption.YES}|${QuestionId.INCOME_RENTAL}:${AnswerOption.YES}|${QuestionId.INCOME_OTHER}:${AnswerOption.YES}`,
                       requiredDocuments: [
                         DocumentType.AADHAAR,
                         DocumentType.PAN_CARD,
                         DocumentType.FORM_16,
                         DocumentType.BANK_STATEMENT,
                       ],
                     },
             
            
                   ],
            },
            {
              type: PlanGroupType.ITR_FILING,
              name: 'NRI',
              description: 'For individual tax payers',
              price: 4999,
              questions: [
                {
                  questionId: QuestionId.RESIDENTIAL_STATUS,
                  text: 'Whether your Residential Status is RESIDENT during the financial year?',
                  type: QuestionType.SINGLE_CHOICE,
                  options: [
                    AnswerOption.YES,
                    AnswerOption.NO,
                    AnswerOption.NOT_AWARE,
                  ],
                },
                {
                  questionId: QuestionId.INCOME_ABOVE_50L,
                  text: 'Whether your income exceeds INR 50 Lacs during the financial year?',
                  type: QuestionType.YES_NO,
                  options: [AnswerOption.YES, AnswerOption.NO],
                },
                {
                  questionId: QuestionId.INCOME_SOURCES,
                  text: 'Whether you have income from following sources?',
                  type: QuestionType.GROUP,
                  questions: [
                    {
                      questionId: QuestionId.INCOME_SALARY,
                      text: 'Salary / Pension Income (Single or Multiple)',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_RENTAL,
                      text: 'Rent Income from House Property',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_BUSINESS,
                      text: 'Having Business or Profession Income',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                      hasSubGroup: true,
                      subGroup: {
                        type: QuestionType.SINGLE_CHOICE,
                        options: Object.values(BusinessType),
                      },
                    },
                    {
                      questionId: QuestionId.INCOME_CAPITAL_GAINS,
                      text: 'Capital Gains Income if any',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                      hasSubGroup: true,
                      subGroup: {
                        type: QuestionType.SINGLE_CHOICE,
                        options: Object.values(CapitalGainsType),
                      },
                    },
                    {
                      questionId: QuestionId.INCOME_OTHER,
                      text: 'Any Other Income not covered above',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                    {
                      questionId: QuestionId.INCOME_FOREIGN,
                      text: 'Any Income from Foreign Sources',
                      type: QuestionType.YES_NO,
                      options: [AnswerOption.YES, AnswerOption.NO],
                      groupId: QuestionId.INCOME_SOURCES,
                    },
                  ],
                },
              ],
              plans: [
                {
                  name: PlanName.NRI_PREMIUM,
                  type: PlanType.COMPLEX,
                  description: 'Premium NRI Tax Filing Service',
                  price: 4999,
                  priceType: PriceType.NON_FIXED,
                  features: [
                    'Complete NRI Tax Filing',
                    'Foreign Income Declaration',
                    'DTAA Benefits',
                    'Investment Income Reporting',
                    'Priority Email Support',
                    'Dedicated Tax Expert',
                    'Foreign Asset Disclosure',
                  ],
                  icon: 'nri-premium-icon.svg',
                  logic: `${QuestionId.RESIDENTIAL_STATUS}:${AnswerOption.NO}`,
                  requiredDocuments: [
                    DocumentType.PASSPORT,
                    DocumentType.PAN_CARD,
                    DocumentType.BANK_STATEMENT,
                    DocumentType.FORM_16,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.ADVANCE_TAX_CALCULATION,
          name: 'Advance Tax Calculation',
          description: 'Advance Tax Calculation Services',
          price: 999,
          subGroups: [
            {
              type: PlanGroupType.ADVANCE_TAX_CALCULATION,
              name: 'ADVANCE_TAX_BASIC',
              description: 'Basic Advance Tax Calculation',
              features: ['Simple Tax Calculation', 'Email Support'],
              price: 999,
              plans: [
                {
                  name: PlanName.ADVANCE_TAX_BASIC,
                  type: PlanType.SIMPLE,
                  description: 'Basic Advance Tax Calculation',
                  price: 999,
                  priceType: PriceType.FIXED,
                  features: ['Simple Tax Calculation', 'Email Support'],
                  icon: 'advance-tax-basic-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.ADVANCE_TAX_CALCULATION,
              name: 'ADVANCE_TAX_ADVANCED',
              description: 'Advanced Advance Tax Calculation',
              features: ['Advanced Tax Calculation', 'Expert Support'],
              price: 4999,
              plans: [
                {
                  name: PlanName.ADVANCE_TAX_ADVANCED,
                  type: PlanType.COMPLEX,
                  description: 'Advanced Advance Tax Calculation',
                  price: 4999,
                  priceType: PriceType.NON_FIXED,
                  features: ['Advanced Tax Calculation', 'Expert Support'],
                  icon: 'advance-tax-advanced-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.TDS_TCS_RETURN_FILING,
          name: 'TDS/TCS Return Filing (per form)',
          description: 'TDS/TCS Return Filing (per form)',
          price: 1999,
          subGroups: [
            {
              type: PlanGroupType.TDS_TCS_RETURN_FILING,
              name: 'TDS_BASIC',
              description: 'Basic TDS Return Filing',
              features: ['Basic Filing', 'Email Support'],
              price: 1999,
              questions: [
                {
                  questionId: QuestionId.TRANSACTION_COUNT,
                  text: 'Transaction Count (Less than 100 or More than 100)?',
                  type: QuestionType.SINGLE_CHOICE,
                  options: [
                    AnswerOption.LESS_THAN_100,
                    AnswerOption.MORE_THAN_100,
                  ],
                },
              ],
              plans: [
                {
                  name: PlanName.TDS_BASIC,
                  type: PlanType.SIMPLE,
                  description: 'Basic TDS Return Filing',
                  price: 1999,
                  priceType: PriceType.FIXED,
                  features: ['Basic Filing', 'Email Support'],
                  icon: 'tds-basic-icon.svg',
                  logic: `${QuestionId.TRANSACTION_COUNT}:${AnswerOption.LESS_THAN_100}`,
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.TDS_TCS_RETURN_FILING,
              name: 'TDS_ADVANCED',
              description: 'Advanced TDS Return Filing',
              features: ['Advanced Filing', '24/7 Support'],
              price: 3499,
              questions: [
                {
                  questionId: QuestionId.TRANSACTION_COUNT,
                  text: 'Transaction Count (Less than 100 or More than 100)?',
                  type: QuestionType.SINGLE_CHOICE,
                  options: [
                    AnswerOption.LESS_THAN_100,
                    AnswerOption.MORE_THAN_100,
                  ],
                },
              ],
              plans: [
                {
                  name: PlanName.TDS_ADVANCED,
                  type: PlanType.SIMPLE,
                  description: 'Advanced TDS Return Filing',
                  price: 3499,
                  priceType: PriceType.NON_FIXED,
                  features: ['Advanced Filing', '24/7 Support'],
                  icon: 'tds-advanced-icon.svg',
                  logic: `${QuestionId.TRANSACTION_COUNT}:${AnswerOption.MORE_THAN_100}`,
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.BANK_STATEMENT,
                    DocumentType.FORM_16,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.TAX_PLANNING,
          name: 'Tax Planning',
          description: 'Tax Planning for Individuals and Businesses',
          price: 1999,
          subGroups: [
            {
              type: PlanGroupType.TAX_PLANNING,
              name: 'TAX_PLANNING_BASIC',
              description: 'Basic Tax Planning',
              features: ['Basic Tax Planning', 'Email Support'],
              price: 4999,
              plans: [
                {
                  name: PlanName.TAX_PLANNING_BASIC,
                  type: PlanType.SIMPLE,
                  description: 'Basic Tax Planning',
                  price: 4999,
                  priceType: PriceType.FIXED,
                  features: ['Basic Tax Planning', 'Email Support'],
                  icon: 'tax-planning-basic-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.TAX_PLANNING,
              name: 'TAX_PLANNING_ADVANCED',
              description: 'Advanced Tax Planning',
              features: ['Advanced Tax Planning', 'Expert Support'],
              price: 9999,
              plans: [
                {
                  name: PlanName.TAX_PLANNING_ADVANCED,
                  type: PlanType.COMPLEX,
                  description: 'Advanced Tax Planning',
                  price: 9999,
                  priceType: PriceType.NON_FIXED,
                  features: ['Advanced Tax Planning', 'Expert Support'],
                  icon: 'tax-planning-advanced-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.OTHERS,
          name: 'Others',
          description: 'Other Services',
          price: 999,
          subGroups: [
            {
              type: PlanGroupType.OTHERS,
              name: 'FOREIGN_REMITTANCE',
              description: 'Foreign Remittance (Form 15CA/15CB)',
              features: ['Complete Remittance Filing', 'Dedicated Support'],
              price: 2999,
              plans: [
                {
                  name: PlanName.FOREIGN_REMITTANCE,
                  type: PlanType.COMPLEX,
                  description: 'Foreign Remittance (Form 15CA/15CB)',
                  price: 2999,
                  priceType: PriceType.FIXED,
                  features: ['Complete Remittance Filing', 'Dedicated Support'],
                  icon: 'foreign-remittance-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.PASSPORT,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.OTHERS,
              name: 'TDS_IMMOVABLE_PROPERTY',
              description: 'TDS on Immovable Property FOR 26QB',
              features: ['TDS Filing', 'Email Support'],
              price: 1999,
              plans: [
                {
                  name: PlanName.TDS_IMMOVABLE_PROPERTY,
                  type: PlanType.SIMPLE,
                  description: 'TDS on Immovable Property FOR 26QB',
                  price: 1999,
                  priceType: PriceType.FIXED,
                  features: ['TDS Filing', 'Email Support'],
                  icon: 'tds-immovable-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.PROPERTY_PAPERS,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.OTHERS,
              name: 'LOWER_TAX_DEDUCTION_CERTIFICATE',
              description: 'Lower Tax Deduction Certificate',
              features: ['Tax Deduction Certificate Filing', 'Expert Advice'],
              price: 14999,
              plans: [
                {
                  name: PlanName.LOWER_TAX_DEDUCTION_CERTIFICATE,
                  type: PlanType.COMPLEX,
                  description: 'Lower Tax Deduction Certificate',
                  price: 14999,
                  priceType: PriceType.LUMPSUM,
                  features: [
                    'Tax Deduction Certificate Filing',
                    'Expert Advice',
                  ],
                  icon: 'lower-tax-deduction-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.OTHERS,
              name: 'TAX_AUDIT',
              description: 'Tax Audit',
              features: ['Comprehensive Tax Audit', 'Expert Support'],
              price: 24999,
              plans: [
                {
                  name: PlanName.TAX_AUDIT,
                  type: PlanType.COMPLEX,
                  description: 'Tax Audit',
                  price: 24999,
                  priceType: PriceType.LUMPSUM,
                  features: ['Comprehensive Tax Audit', 'Expert Support'],
                  icon: 'tax-audit-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.BUSINESS_REGISTRATION,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.REPLY_TO_NOTICE,
          name: 'Reply to Notice',
          description: 'Reply to Notice',
          price: 999,
          subGroups: [
            {
              type: PlanGroupType.REPLY_TO_NOTICE,
              name: 'REPLY_TO_NOTICE_BASIC',
              description: 'Basic Reply to Notice',
              features: ['Simple Reply', 'Email Support'],
              price: 999,
              plans: [
                {
                  name: PlanName.REPLY_TO_NOTICE_BASIC,
                  type: PlanType.SIMPLE,
                  description: 'Basic Reply to Notice',
                  price: 999,
                  priceType: PriceType.FIXED,
                  features: ['Simple Reply', 'Email Support'],
                  icon: 'reply-notice-basic-icon.svg',
                  logic: '',
                  requiredDocuments: [DocumentType.PAN_CARD],
                },
              ],
            },
            {
              type: PlanGroupType.REPLY_TO_NOTICE,
              name: 'REPLY_TO_NOTICE_ADVANCED',
              description: 'Advanced Reply to Notice',
              features: ['Detailed Reply', '24/7 Support'],
              price: 1999,
              plans: [
                {
                  name: PlanName.REPLY_TO_NOTICE_ADVANCED,
                  type: PlanType.COMPLEX,
                  description: 'Advanced Reply to Notice',
                  price: 1999,
                  priceType: PriceType.NON_FIXED,
                  features: ['Detailed Reply', '24/7 Support'],
                  icon: 'reply-notice-advanced-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.REPLY_TO_NOTICE,
              name: 'REPLY_TO_NOTICE_SCRUTINY',
              description: 'Scrutiny Assessment Reply to Notice',
              features: ['Scrutiny Reply', 'Expert Support'],
              price: 24999,
              plans: [
                {
                  name: PlanName.REPLY_TO_NOTICE_SCRUTINY,
                  type: PlanType.COMPLEX,
                  description: 'Scrutiny Assessment Reply to Notice',
                  price: 24999,
                  priceType: PriceType.LUMPSUM,
                  features: ['Scrutiny Reply', 'Expert Support'],
                  icon: 'reply-notice-scrutiny-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
          ],
        },
        {
          type: PlanGroupType.APPEAL,
          name: 'Appeal',
          description: 'Appeal',
          price: 34999,
          subGroups: [
            {
              type: PlanGroupType.APPEAL,
              name: 'APPEAL_CIT_A',
              description: 'Appeal in Form 35 (CIT-A)',
              features: ['Appeal Filing', 'Expert Support'],
              price: 349999,
              plans: [
                {
                  name: PlanName.APPEAL_CIT_A,
                  type: PlanType.COMPLEX,
                  price: 349999,
                  priceType: PriceType.LUMPSUM,
                  description: 'Appeal in Form 35 (CIT-A)',
                  features: ['Appeal Filing', 'Expert Support'],
                  icon: 'appeal-cit-a-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
            {
              type: PlanGroupType.APPEAL,
              name: 'APPEAL_ITAT',
              description: 'Appeal in Form 36 (ITAT)',
              features: ['Appeal Filing', '24/7 Support'],
              price: 44999,
              plans: [
                {
                  name: PlanName.APPEAL_ITAT,
                  type: PlanType.COMPLEX,
                  price: 44999,
                  priceType: PriceType.LUMPSUM,
                  description: 'Appeal in Form 36 (ITAT)',
                  features: ['Appeal Filing', '24/7 Support'],
                  icon: 'appeal-itat-icon.svg',
                  logic: '',
                  requiredDocuments: [
                    DocumentType.PAN_CARD,
                    DocumentType.FORM_16,
                    DocumentType.BANK_STATEMENT,
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: ServiceType.GST_FILING,
      description: 'GST Filing and Compliance Services',
      countries: [
        CountryIdentifier.INDIA,
        CountryIdentifier.UAE,
        CountryIdentifier.SINGAPORE,
      ],
      planGroups: [
        // Add plan groups for GST filing
      ],
    },
    {
      name: ServiceType.FEMA_COMPLIANCE,
      description: 'FEMA Compliance and Advisory Services',
      countries: [
        CountryIdentifier.INDIA,
        CountryIdentifier.SINGAPORE,
        CountryIdentifier.HONG_KONG,
      ],
      planGroups: [
        // Add plan groups for FEMA compliance
      ],
    },
    {
      name: ServiceType.ROC_SERVICES,
      description: 'Registrar of Companies Services',
      countries: [CountryIdentifier.INDIA],
      planGroups: [
        // Add plan groups for ROC services
      ],
    },
    {
      name: ServiceType.BUSINESS_ADVISORY,
      description: 'Business Advisory and Consulting Services',
      countries: [
        CountryIdentifier.INDIA,
        CountryIdentifier.UAE,
        CountryIdentifier.QATAR,
        CountryIdentifier.SAUDI_ARABIA,
        CountryIdentifier.SINGAPORE,
        CountryIdentifier.HONG_KONG,
      ],
      planGroups: [
        // Add plan groups for business advisory
      ],
    },
    {
      name: ServiceType.TDS_FILING,
      description: 'TDS Filing Services',
      countries: [CountryIdentifier.INDIA],
      planGroups: [
        // Add plan groups for TDS filing
      ],
    },
  ],
};
