import mongoose, { Schema, Document } from "mongoose";

export interface ISymptom extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  severity: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  duration?: string;
  bodyPart?: string;
  description?: string;
  triggers?: string[];
  relatedMedications?: string[];
  recordedAt: Date;
  resolvedAt?: Date;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SymptomSchema = new Schema<ISymptom>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    severity: { type: Number, required: true, min: 1, max: 10 },
    duration: { type: String },
    bodyPart: { type: String },
    description: { type: String },
    triggers: [{ type: String }],
    relatedMedications: [{ type: String }],
    recordedAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date },
    isResolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

SymptomSchema.index({ userId: 1, recordedAt: -1 });
SymptomSchema.index({ userId: 1, isResolved: 1 });

export default mongoose.models.Symptom || mongoose.model<ISymptom>("Symptom", SymptomSchema);
