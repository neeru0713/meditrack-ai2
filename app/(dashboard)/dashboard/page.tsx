import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Vital from "@/lib/models/Vital";
import Medication from "@/lib/models/Medication";
import Appointment from "@/lib/models/Appointment";
import Symptom from "@/lib/models/Symptom";
import { Activity, Pill, Calendar, Stethoscope, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { formatDate, getVitalStatus, vitalLabel, formatVitalValue, frequencyLabel } from "@/lib/utils";
import Link from "next/link";
import DashboardCharts from "@/components/charts/DashboardCharts";

async function getDashboardData(userId: string) {
  await connectDB();
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [recentVitals, activeMeds, upcomingAppts, activeSymptoms, vitalHistory] = await Promise.all([
    Vital.find({ userId }).sort({ recordedAt: -1 }).limit(5).lean(),
    Medication.find({ userId, isActive: true }).sort({ createdAt: -1 }).limit(5).lean(),
    Appointment.find({ userId, appointmentDate: { $gte: now }, status: "upcoming" }).sort({ appointmentDate: 1 }).limit(3).lean(),
    Symptom.find({ userId, isResolved: false }).sort({ recordedAt: -1 }).limit(5).lean(),
    Vital.find({ userId, type: "heart_rate", recordedAt: { $gte: thirtyDaysAgo } }).sort({ recordedAt: 1 }).lean(),
  ]);

  return { recentVitals, activeMeds, upcomingAppts, activeSymptoms, vitalHistory };
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;
  const { recentVitals, activeMeds, upcomingAppts, activeSymptoms, vitalHistory } = await getDashboardData(userId);

  const stats = [
    { label: "Active Medications", value: activeMeds.length, icon: Pill, color: "text-blue-600 bg-blue-50", href: "/dashboard/medications" },
    { label: "Upcoming Appointments", value: upcomingAppts.length, icon: Calendar, color: "text-violet-600 bg-violet-50", href: "/dashboard/appointments" },
    { label: "Active Symptoms", value: activeSymptoms.length, icon: Stethoscope, color: "text-amber-600 bg-amber-50", href: "/dashboard/symptoms" },
    { label: "Vitals Logged", value: recentVitals.length, icon: Activity, color: "text-emerald-600 bg-emerald-50", href: "/dashboard/vitals" },
  ];

  const chartData = vitalHistory.map((v) => ({
    date: formatDate(v.recordedAt as Date),
    value: v.value,
  }));

  return (
    <div className="space-y-6">
      <div className="animate-in">
        <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {session!.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here&apos;s your health overview for today</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in animate-in-delay-1">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="stat-card group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{value}</p>
            <p className="text-sm text-muted-foreground mt-1">{label}</p>
            <TrendingUp className="absolute top-4 right-4 w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors" />
          </Link>
        ))}
      </div>

      {/* Charts + recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-in animate-in-delay-2">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border/50 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg" style={{ fontFamily: "var(--font-display)" }}>Heart Rate (30 days)</h2>
            <Link href="/dashboard/vitals" className="text-sm text-primary hover:underline">View all →</Link>
          </div>
          <DashboardCharts data={chartData} />
        </div>

        {/* Upcoming appointments */}
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg" style={{ fontFamily: "var(--font-display)" }}>Upcoming</h2>
            <Link href="/dashboard/appointments" className="text-sm text-primary hover:underline">All →</Link>
          </div>
          {upcomingAppts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Calendar className="w-10 h-10 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">No upcoming appointments</p>
              <Link href="/dashboard/appointments" className="text-xs text-primary mt-1 hover:underline">Add one →</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppts.map((appt) => (
                <div key={String(appt._id)} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{appt.doctorName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(appt.appointmentDate as Date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent vitals + active symptoms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-in animate-in-delay-3">
        {/* Recent vitals */}
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg" style={{ fontFamily: "var(--font-display)" }}>Recent Vitals</h2>
            <Link href="/dashboard/vitals" className="text-sm text-primary hover:underline">Add vital →</Link>
          </div>
          {recentVitals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="w-10 h-10 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">No vitals logged yet</p>
              <Link href="/dashboard/vitals" className="text-xs text-primary mt-1 hover:underline">Log your first vital →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentVitals.map((v) => {
                const status = getVitalStatus(v.type, v.value, v.value2);
                return (
                  <div key={String(v._id)} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{vitalLabel(v.type)}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(v.recordedAt as Date)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{formatVitalValue(v.type, v.value, v.value2, v.unit)}</span>
                      {status === "normal" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                      {status === "warning" && <AlertCircle className="w-4 h-4 text-amber-500" />}
                      {status === "critical" && <AlertCircle className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Active medications */}
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg" style={{ fontFamily: "var(--font-display)" }}>Active Medications</h2>
            <Link href="/dashboard/medications" className="text-sm text-primary hover:underline">Manage →</Link>
          </div>
          {activeMeds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Pill className="w-10 h-10 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">No active medications</p>
              <Link href="/dashboard/medications" className="text-xs text-primary mt-1 hover:underline">Add medication →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {activeMeds.map((med) => (
                <div key={String(med._id)} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Pill className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{med.name}</p>
                    <p className="text-xs text-muted-foreground">{med.dosage} · {frequencyLabel(med.frequency)}</p>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">Active</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
