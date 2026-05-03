import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Medication from "@/lib/models/Medication";
import { z } from "zod";

const medicationSchema = z.object({
  name: z.string().min(1).max(100),
  dosage: z.string().min(1),
  frequency: z.enum(["once_daily", "twice_daily", "three_times_daily", "four_times_daily", "weekly", "as_needed", "custom"]),
  customFrequency: z.string().optional(),
  times: z.array(z.string()).optional(),
  startDate: z.string(),
  endDate: z.string().optional(),
  prescribedBy: z.string().optional(),
  purpose: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
  pillsRemaining: z.number().optional(),
  refillDate: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const active = url.searchParams.get("active");

  await connectDB();
  const query: Record<string, unknown> = { userId: session.user.id };
  if (active !== null) query.isActive = active === "true";

  const medications = await Medication.find(query).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ medications });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = medicationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  await connectDB();
  const med = await Medication.create({
    ...parsed.data,
    userId: session.user.id,
    startDate: new Date(parsed.data.startDate),
    endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : undefined,
    refillDate: parsed.data.refillDate ? new Date(parsed.data.refillDate) : undefined,
  });

  return NextResponse.json(med, { status: 201 });
}
