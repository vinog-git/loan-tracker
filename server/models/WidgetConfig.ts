import mongoose, { Schema, Document } from 'mongoose';

export interface IWidget {
  id: string;
  type: string;
  loanSubmissionId: mongoose.Types.ObjectId;
  order: number;
}

export interface IWidgetConfig extends Document {
  dashboardId: string;
  widgets: IWidget[];
  createdAt: number;
  updatedAt: number;
}

const WidgetSchema = new Schema<IWidget>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    loanSubmissionId: { type: Schema.Types.ObjectId, ref: 'LoanSubmission', required: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const WidgetConfigSchema = new Schema<IWidgetConfig>({
  dashboardId: { type: String, required: true, unique: true },
  widgets: { type: [WidgetSchema], default: [] },
  createdAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: () => Date.now() },
});

WidgetConfigSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

export default mongoose.model<IWidgetConfig>('WidgetConfig', WidgetConfigSchema);
