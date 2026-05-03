import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createGroq } from "@ai-sdk/groq";
import { streamText } from "ai";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messages } = await req.json();

  const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

  const result = await streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: `You are MediTrack AI's health assistant. You help users understand their symptoms, 
medications, and health data. You are knowledgeable, empathetic, and always:
1. Provide helpful, factual information about health topics
2. Suggest when to seek immediate medical attention for serious symptoms
3. Remind users that you're an AI and not a substitute for professional medical advice
4. Help users prepare questions for their doctor
5. Be concise and clear — use bullet points when listing multiple items
6. Never diagnose conditions — instead explain possible causes and recommend professional evaluation

Keep responses friendly and under 300 words unless the topic requires more detail.`,
    messages,
    maxTokens: 800,
  });

  return result.toDataStreamResponse();
}
