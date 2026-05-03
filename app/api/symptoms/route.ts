import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Symptom from "@/lib/models/Symptom";
import { z } from "zod";

const symptomSchema = z.object({
  name: z.string().min(1).max(100),
  severity: z.number().min(1).max(10),
  duration: z.string().optional(),
  bodyPart: z.string().optional(),
  description: z.string().optional(),
  triggers: z.array(z.string()).optional(),
  recordedAt: z.string().optional(),
  isResolved: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const resolved = url.searchParams.get("resolved");
  await connectDB();
  const query: Record<string, unknown> = { userId: session.user.id };
  if (resolved !== null) query.isResolved = resolved === "true";
  const symptoms = await Symptom.find(query).sort({ recordedAt: -1 }).lean();
  return NextResponse.json({ symptoms });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = symptomSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  await connectDB();
  const symptom = await Symptom.create({
    ...parsed.data,
    userId: session.user.id,
    recordedAt: parsed.data.recordedAt ? new Date(parsed.data.recordedAt) : new Date(),
  });
  return NextResponse.json(symptom, { status: 201 });
}
