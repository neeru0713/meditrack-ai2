import mongoose, { Schema, Document } from "mongoose";

export interface IMedication extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  dosage: string;
  frequency: "once_daily" | "twice_daily" | "three_times_daily" | "four_times_daily" | "weekly" | "as_needed" | "custom";
  customFrequency?: string;
  times?: string[];
  startDate: Date;
  endDate?: Date;
  prescribedBy?: string;
  purpose?: string;
  sideEffects?: string[];
  notes?: string;
  isActive: boolean;
  refillDate?: Date;
  pillsRemaining?: number;
  createdAt: Date;
  updatedAt: Date;
}

const MedicationSchema = new Schema<IMedication>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true },
    frequency: {
      type: String,
      enum: ["once_daily", "twice_daily", "three_times_daily", "four_times_daily", "weekly", "as_needed", "custom"],
      required: true,
    },
    customFrequency: { type: String },
    times: [{ type: String }],
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    prescribedBy: { type: String },
    purpose: { type: String },
    sideEffects: [{ type: String }],
    notes: { type: String },
    isActive: { type: Boolean, default: true },
    refillDate: { type: Date },
    pillsRemaining: { type: Number },
  },
  { timestamps: true }
);

MedicationSchema.index({ userId: 1, isActive: 1 });
MedicationSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Medication || mongoose.model<IMedication>("Medication", MedicationSchema);
