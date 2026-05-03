import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Vital from "@/lib/models/Vital";
import { z } from "zod";

const vitalSchema = z.object({
  type: z.enum(["blood_pressure", "heart_rate", "blood_glucose", "weight", "temperature", "oxygen_saturation", "respiratory_rate"]),
  value: z.number().positive(),
  value2: z.number().optional(),
  unit: z.string().min(1),
  notes: z.string().optional(),
  recordedAt: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const page = parseInt(url.searchParams.get("page") || "1");

  await connectDB();
  const query: Record<string, unknown> = { userId: session.user.id };
  if (type) query.type = type;

  const [vitals, total] = await Promise.all([
    Vital.find(query).sort({ recordedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Vital.countDocuments(query),
  ]);

  return NextResponse.json({ vitals, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = vitalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  await connectDB();
  const vital = await Vital.create({
    ...parsed.data,
    userId: session.user.id,
    recordedAt: parsed.data.recordedAt ? new Date(parsed.data.recordedAt) : new Date(),
  });

  return NextResponse.json(vital, { status: 201 });
}
