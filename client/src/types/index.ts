export type FieldType = 'text' | 'number' | 'boolean' | 'date' | 'select' | 'currency';

export interface FormField {
  fieldName: string;
  fieldKey: string;
  fieldType: FieldType;
  defaultValue: any;
  options: string[];
  required: boolean;
  order: number;
}

export interface FormTemplate {
  _id: string;
  name: string;
  description: string;
  fields: FormField[];
  cardFields: string[];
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

export interface Widget {
  id: string;
  type: string;
  loanSubmissionId: string;
  chartType: ChartType;
  xAxisField: string;
  dataFields: string[];
  tooltipFields: string[];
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
