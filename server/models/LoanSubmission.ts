import mongoose, { Schema, Document } from 'mongoose';

export interface ILoanSubmission extends Document {
  userId: mongoose.Types.ObjectId;
  templateId: mongoose.Types.ObjectId;
  name: string;
  values: Map<string, any>;
  createdAt: number;
  updatedAt: number;
}

const LoanSubmissionSchema = new Schema<ILoanSubmission>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'FormTemplate', required: true },
  name: { type: String, required: true },
  values: { type: Map, of: Schema.Types.Mixed, required: true },
  createdAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: () => Date.now() },
});

LoanSubmissionSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

export default mongoose.model<ILoanSubmission>('LoanSubmission', LoanSubmissionSchema);
