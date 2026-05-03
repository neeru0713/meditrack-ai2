import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Heart, Brain, Shield, TrendingUp, Calendar, Pill, Activity, ArrowRight, CheckCircle } from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen gradient-mesh overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            MediTrack AI
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary">Sign in</Link>
          <Link href="/register" className="btn-primary">Get started free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
          <Brain className="w-4 h-4" />
          AI-powered health intelligence
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          Your health,<br />
          <span className="text-primary italic">understood deeply</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
          Track vitals, medications, symptoms and appointments — then let AI analyse patterns, detect anomalies, and guide you toward better health outcomes.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register" className="btn-primary text-base px-8 py-3.5">
            Start tracking for free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="btn-secondary text-base px-8 py-3.5">
            Sign in to your account
          </Link>
        </div>
        <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          {["No credit card required", "HIPAA-conscious design", "AI insights in seconds"].map((item) => (
            <div key={item} className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: Activity, title: "Vital Signs Tracking", desc: "Log blood pressure, heart rate, glucose, weight and more. Visualise trends over time with beautiful charts.", color: "bg-emerald-50 text-emerald-700" },
            { icon: Brain, title: "AI Health Insights", desc: "Our AI analyses your data, detects patterns, flags anomalies and gives personalised health guidance.", color: "bg-violet-50 text-violet-700" },
            { icon: Pill, title: "Medication Manager", desc: "Track all your medications, dosages and schedules. Get smart reminders and refill alerts.", color: "bg-blue-50 text-blue-700" },
            { icon: Calendar, title: "Appointment Tracker", desc: "Manage doctor visits, follow-ups and lab appointments. Never miss an important healthcare date.", color: "bg-amber-50 text-amber-700" },
            { icon: TrendingUp, title: "Symptom Journal", desc: "Log symptoms with severity scores. AI identifies correlations between symptoms and triggers.", color: "bg-rose-50 text-rose-700" },
            { icon: Shield, title: "Secure & Private", desc: "Your health data is encrypted and protected. Multi-factor auth and secure session management.", color: "bg-teal-50 text-teal-700" },
          ].map(({ icon: Icon, title, desc, color }, i) => (
            <div key={title} className="stat-card animate-in" style={{ animationDelay: `${i * 0.07}s` }}>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-lg mb-2" style={{ fontFamily: "var(--font-display)" }}>{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-primary" />
            <span>MediTrack AI — Your intelligent health companion</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Built by <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Your Name</a></span>
            <span>·</span>
            <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">GitHub</a>
            <span>·</span>
            <a href="https://linkedin.com/in/yourusername" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
