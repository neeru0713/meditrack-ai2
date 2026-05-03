import mongoose, { Schema, Document } from "mongoose";

export interface IVital extends Document {
  userId: mongoose.Types.ObjectId;
  type: "blood_pressure" | "heart_rate" | "blood_glucose" | "weight" | "temperature" | "oxygen_saturation" | "respiratory_rate";
  value: number;
  value2?: number; // For blood pressure (diastolic)
  unit: string;
  notes?: string;
  recordedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VitalSchema = new Schema<IVital>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["blood_pressure", "heart_rate", "blood_glucose", "weight", "temperature", "oxygen_saturation", "respiratory_rate"],
      required: true,
    },
    value: { type: Number, required: true },
    value2: { type: Number },
    unit: { type: String, required: true },
    notes: { type: String },
    recordedAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true }
);

VitalSchema.index({ userId: 1, recordedAt: -1 });
VitalSchema.index({ userId: 1, type: 1, recordedAt: -1 });

export default mongoose.models.Vital || mongoose.model<IVital>("Vital", VitalSchema);
