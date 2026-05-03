import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Vital from "@/lib/models/Vital";
import Medication from "@/lib/models/Medication";
import Symptom from "@/lib/models/Symptom";
import Appointment from "@/lib/models/Appointment";
import { createGroq } from "@ai-sdk/groq";
import { streamText } from "ai";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { type = "general" } = body;

  await connectDB();
  const userId = session.user.id;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [recentVitals, activeMeds, recentSymptoms, upcomingAppts] = await Promise.all([
    Vital.find({ userId, recordedAt: { $gte: thirtyDaysAgo } }).sort({ recordedAt: -1 }).limit(50).lean(),
    Medication.find({ userId, isActive: true }).lean(),
    Symptom.find({ userId, recordedAt: { $gte: sevenDaysAgo } }).sort({ recordedAt: -1 }).lean(),
    Appointment.find({ userId, appointmentDate: { $gte: now }, status: "upcoming" }).sort({ appointmentDate: 1 }).limit(5).lean(),
  ]);

  const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

  const prompts: Record<string, string> = {
    general: `You are MediTrack AI, a compassionate and knowledgeable health data analyst.
Analyse the following personal health data and provide 3-4 clear, actionable insights.
Be specific about patterns you notice. Use bullet points with emojis for readability.
Always include a disclaimer that this is not medical advice.

RECENT VITALS (last 30 days):
${JSON.stringify(recentVitals.map(v => ({ type: v.type, value: v.value, value2: v.value2, unit: v.unit, date: v.recordedAt })), null, 2)}

ACTIVE MEDICATIONS:
${JSON.stringify(activeMeds.map(m => ({ name: m.name, dosage: m.dosage, frequency: m.frequency, purpose: m.purpose })), null, 2)}

RECENT SYMPTOMS (last 7 days):
${JSON.stringify(recentSymptoms.map(s => ({ name: s.name, severity: s.severity, description: s.description })), null, 2)}

UPCOMING APPOINTMENTS:
${JSON.stringify(upcomingAppts.map(a => ({ doctor: a.doctorName, date: a.appointmentDate, type: a.type })), null, 2)}

Provide insights about:
1. Any vital signs trends (positive or concerning)
2. Medication adherence considerations
3. Symptom patterns if any
4. Preparation for upcoming appointments
5. One personalised wellness tip based on the data

Format your response in clear sections with emojis. Be warm, encouraging, and specific.`,

    weekly: `Create a warm, personalised weekly health digest for this user.

Data for the past week:
VITALS: ${JSON.stringify(recentVitals.filter(v => new Date(v.recordedAt as Date) >= sevenDaysAgo).map(v => ({ type: v.type, value: v.value, unit: v.unit })))}
SYMPTOMS: ${JSON.stringify(recentSymptoms.map(s => ({ name: s.name, severity: s.severity })))}
MEDICATIONS: ${activeMeds.length} active medications

Write a 3-paragraph health digest: what went well, what to watch, and one positive goal for next week.`,

    medications: `Analyse this person's medication regimen and provide helpful insights.
MEDICATIONS: ${JSON.stringify(activeMeds.map(m => ({ name: m.name, dosage: m.dosage, frequency: m.frequency, purpose: m.purpose, startDate: m.startDate })), null, 2)}
SYMPTOMS: ${JSON.stringify(recentSymptoms.map(s => s.name))}

Provide:
1. Medication schedule summary
2. Any potential timing considerations
3. What symptoms to monitor
4. General medication safety reminders
(Always note this is not medical advice, consult your doctor)`,
  };

  const result = await streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: "You are a caring AI health assistant. Be specific, empathetic, and always recommend professional medical consultation for health decisions.",
    prompt: prompts[type] || prompts.general,
    maxTokens: 1200,
  });

  return result.toDataStreamResponse();
}
