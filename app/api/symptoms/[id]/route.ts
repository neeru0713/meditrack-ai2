import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Symptom from "@/lib/models/Symptom";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  await connectDB();
  const update: Record<string, unknown> = { ...body };
  if (body.isResolved && !body.resolvedAt) update.resolvedAt = new Date();
  const symptom = await Symptom.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    update,
    { new: true }
  );
  if (!symptom) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(symptom);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  await Symptom.findOneAndDelete({ _id: id, userId: session.user.id });
  return NextResponse.json({ message: "Deleted" });
}
