import mongoose, { Schema, Document } from 'mongoose';

export interface IFormField {
  fieldName: string;
  fieldKey: string;
  fieldType: 'text' | 'number' | 'boolean' | 'date' | 'select' | 'currency' | 'color';
  defaultValue: any;
  options: string[];
  required: boolean;
  order: number;
}

export interface IEMIMappings {
  principalOutstanding?: string;
  interestRate?: string;
  unpaidInstallments?: string;
  emi?: string;
  color?: string;
  label?: string;
}

export interface IFormTemplate extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  fields: IFormField[];
  cardFields: string[];
  emiMappings: IEMIMappings;
  isSystem: boolean;
  createdAt: number;
  updatedAt: number;
}

const FormFieldSchema = new Schema<IFormField>(
  {
    fieldName: { type: String, required: true },
    fieldKey: { type: String, required: true },
    fieldType: {
      type: String,
      required: true,
      enum: ['text', 'number', 'boolean', 'date', 'select', 'currency', 'color'],
    },
    defaultValue: { type: Schema.Types.Mixed, default: null },
    options: { type: [String], default: [] },
    required: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const FormTemplateSchema = new Schema<IFormTemplate>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  fields: { type: [FormFieldSchema], required: true },
  cardFields: { type: [String], default: [] },
  emiMappings: {
    type: {
      principalOutstanding: { type: String },
      interestRate: { type: String },
      unpaidInstallments: { type: String },
      emi: { type: String },
      color: { type: String },
      label: { type: String },
    },
    default: {},
  },
  isSystem: { type: Boolean, default: false },
  createdAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: () => Date.now() },
});

FormTemplateSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

export default mongoose.model<IFormTemplate>('FormTemplate', FormTemplateSchema);
