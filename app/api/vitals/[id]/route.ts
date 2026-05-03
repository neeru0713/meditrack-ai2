import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Vital from "@/lib/models/Vital";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  await connectDB();

  const vital = await Vital.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    { ...body, recordedAt: body.recordedAt ? new Date(body.recordedAt) : undefined },
    { new: true, runValidators: true }
  );

  if (!vital) return NextResponse.json({ error: "Vital not found" }, { status: 404 });
  return NextResponse.json(vital);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await connectDB();
  const vital = await Vital.findOneAndDelete({ _id: id, userId: session.user.id });
  if (!vital) return NextResponse.json({ error: "Vital not found" }, { status: 404 });
  return NextResponse.json({ message: "Deleted" });
}
