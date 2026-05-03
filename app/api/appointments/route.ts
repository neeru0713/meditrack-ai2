import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import { z } from "zod";

const appointmentSchema = z.object({
  doctorName: z.string().min(1).max(100),
  specialty: z.string().optional(),
  clinic: z.string().optional(),
  appointmentDate: z.string(),
  duration: z.number().default(30),
  type: z.enum(["checkup", "follow_up", "specialist", "emergency", "telemedicine", "lab", "other"]).default("checkup"),
  status: z.enum(["upcoming", "completed", "cancelled", "rescheduled"]).default("upcoming"),
  reason: z.string().optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  await connectDB();
  const query: Record<string, unknown> = { userId: session.user.id };
  if (status) query.status = status;

  const appointments = await Appointment.find(query).sort({ appointmentDate: -1 }).lean();
  return NextResponse.json({ appointments });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  await connectDB();
  const appt = await Appointment.create({
    ...parsed.data,
    userId: session.user.id,
    appointmentDate: new Date(parsed.data.appointmentDate),
  });
  return NextResponse.json(appt, { status: 201 });
}
