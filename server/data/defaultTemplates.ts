export const DEFAULT_TEMPLATES = [
  {
    name: 'Home Loan',
    description: 'Standard home loan template with EMI calculation support',
    isSystem: true,
    fields: [
      { fieldName: 'Description', fieldKey: 'description', fieldType: 'text', defaultValue: null, options: [], required: false, order: 0 },
      { fieldName: 'Label', fieldKey: 'label', fieldType: 'text', defaultValue: null, options: [], required: false, order: 1 },
      { fieldName: 'Principal OS', fieldKey: 'principal_os', fieldType: 'currency', defaultValue: null, options: [], required: true, order: 2 },
      { fieldName: 'ROI', fieldKey: 'roi', fieldType: 'number', defaultValue: null, options: [], required: true, order: 3 },
      { fieldName: 'EMI', fieldKey: 'emi', fieldType: 'currency', defaultValue: null, options: [], required: true, order: 4 },
      { fieldName: 'Unpaid Installments', fieldKey: 'unpaid_installments', fieldType: 'number', defaultValue: null, options: [], required: true, order: 5 },
      { fieldName: 'Loan End Date', fieldKey: 'loan_end_date', fieldType: 'date', defaultValue: null, options: [], required: false, order: 6 },
      { fieldName: 'Last EMI', fieldKey: 'last_emi', fieldType: 'currency', defaultValue: null, options: [], required: false, order: 7 },
      { fieldName: 'Color', fieldKey: 'color', fieldType: 'color', defaultValue: '#e65100', options: [], required: false, order: 8 },
    ],
    emiMappings: {
      principalOutstanding: 'principal_os',
      interestRate: 'roi',
      emi: 'emi',
      unpaidInstallments: 'unpaid_installments',
      color: 'color',
      label: 'label',
    },
    cardFields: ['principal_os', 'roi', 'emi'],
  },
];
