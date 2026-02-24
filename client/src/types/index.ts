export type FieldType = 'text' | 'number' | 'boolean' | 'date' | 'select' | 'currency' | 'color';

export interface FormField {
  fieldName: string;
  fieldKey: string;
  fieldType: FieldType;
  defaultValue: any;
  options: string[];
  required: boolean;
  order: number;
}

export interface EMIMappings {
  principalOutstanding?: string;
  interestRate?: string;
  unpaidInstallments?: string;
  emi?: string;
  color?: string;
  label?: string;
}

export interface FormTemplate {
  _id: string;
  name: string;
  description: string;
  fields: FormField[];
  cardFields: string[];
  emiMappings?: EMIMappings;
  isSystem?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface LoanSubmission {
  _id: string;
  templateId: string;
  name: string;
  values: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

export type ChartType = 'line' | 'bar' | 'stacked-bar';

export interface WidgetFieldMappings {
  loanAmount?: string;
  interestRate?: string;
  emi?: string;
  endDate?: string;
  unpaidInstallments?: string;
}

export interface Widget {
  id: string;
  type: string;
  label?: string;
  loanSubmissionIds: string[];
  chartType: ChartType;
  xAxisField: string;
  dataFields: string[];
  tooltipFields: string[];
  fieldMappings?: WidgetFieldMappings;
  order: number;
}

export interface WidgetConfig {
  _id: string;
  dashboardId: string;
  widgets: Widget[];
  createdAt: number;
  updatedAt: number;
}

export interface EMIScheduleEntry {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}
