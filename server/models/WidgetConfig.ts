import mongoose, { Schema, Document } from 'mongoose';

export interface IWidgetFieldMappings {
  loanAmount?: string;
  interestRate?: string;
  emi?: string;
  endDate?: string;
  unpaidInstallments?: string;
}

export interface IWidget {
  id: string;
  type: string;
  label?: string;
  loanSubmissionIds: mongoose.Types.ObjectId[];
  chartType: string;
  xAxisField: string;
  dataFields: string[];
  tooltipFields: string[];
  fieldMappings?: IWidgetFieldMappings;
  order: number;
}

export interface IWidgetConfig extends Document {
  userId: mongoose.Types.ObjectId;
  dashboardId: string;
  widgets: IWidget[];
  createdAt: number;
  updatedAt: number;
}

const WidgetSchema = new Schema<IWidget>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    label: { type: String },
    loanSubmissionIds: [{ type: Schema.Types.ObjectId, ref: 'LoanSubmission' }],
    chartType: { type: String, enum: ['line', 'bar', 'stacked-bar'], default: 'line' },
    xAxisField: { type: String, default: 'month' },
    dataFields: { type: [String], default: ['emi', 'principal', 'interest'] },
    tooltipFields: { type: [String], default: [] },
    fieldMappings: {
      type: {
        loanAmount: { type: String },
        interestRate: { type: String },
        emi: { type: String },
        endDate: { type: String },
        unpaidInstallments: { type: String },
      },
      default: undefined,
    },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const WidgetConfigSchema = new Schema<IWidgetConfig>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  dashboardId: { type: String, required: true },
  widgets: { type: [WidgetSchema], default: [] },
  createdAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: () => Date.now() },
});

WidgetConfigSchema.index({ dashboardId: 1, userId: 1 }, { unique: true });

WidgetConfigSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

export default mongoose.model<IWidgetConfig>('WidgetConfig', WidgetConfigSchema);
