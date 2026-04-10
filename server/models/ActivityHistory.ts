import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityHistory extends Document {
  userId: mongoose.Types.ObjectId;
  loanId: mongoose.Types.ObjectId;
  type: 'premium' | 'revert';
  actor: string;
  amount: number;
  month: string; // YYYY-MM
  createdAt: number;
}

const ActivityHistorySchema = new Schema<IActivityHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  loanId: { type: Schema.Types.ObjectId, ref: 'LoanSubmission', required: true },
  type: { type: String, enum: ['premium', 'revert'], required: true },
  actor: { type: String, required: true },
  amount: { type: Number, required: true },
  month: { type: String, required: true },
  createdAt: { type: Number, default: () => Date.now() },
});

export default mongoose.model<IActivityHistory>('ActivityHistory', ActivityHistorySchema);
