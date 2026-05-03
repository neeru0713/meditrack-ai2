import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
  userId: mongoose.Types.ObjectId;
  doctorName: string;
  specialty?: string;
  clinic?: string;
  appointmentDate: Date;
  duration?: number;
  type: "checkup" | "follow_up" | "specialist" | "emergency" | "telemedicine" | "lab" | "other";
  status: "upcoming" | "completed" | "cancelled" | "rescheduled";
  reason?: string;
  notes?: string;
  prescription?: string;
  nextFollowUp?: Date;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctorName: { type: String, required: true, trim: true },
    specialty: { type: String },
    clinic: { type: String },
    appointmentDate: { type: Date, required: true },
    duration: { type: Number, default: 30 },
    type: {
      type: String,
      enum: ["checkup", "follow_up", "specialist", "emergency", "telemedicine", "lab", "other"],
      default: "checkup",
    },
    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled", "rescheduled"],
      default: "upcoming",
    },
    reason: { type: String },
    notes: { type: String },
    prescription: { type: String },
    nextFollowUp: { type: Date },
    location: { type: String },
  },
  { timestamps: true }
);

AppointmentSchema.index({ userId: 1, appointmentDate: -1 });
AppointmentSchema.index({ userId: 1, status: 1 });

export default mongoose.models.Appointment || mongoose.model<IAppointment>("Appointment", AppointmentSchema);
