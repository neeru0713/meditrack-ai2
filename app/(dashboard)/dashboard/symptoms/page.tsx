"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Stethoscope, Trash2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime, severityLabel, severityColor } from "@/lib/utils";
import { format } from "date-fns";

interface Symptom {
  _id: string;
  name: string;
  severity: number;
  duration?: string;
  bodyPart?: string;
  description?: string;
  triggers?: string[];
  recordedAt: string;
  isResolved: boolean;
  resolvedAt?: string;
}

const COMMON_SYMPTOMS = ["Headache", "Fatigue", "Nausea", "Chest Pain", "Back Pain", "Fever", "Cough", "Shortness of Breath", "Dizziness", "Stomach Pain", "Joint Pain", "Muscle Aches"];
const BODY_PARTS = ["Head", "Neck", "Chest", "Abdomen", "Back", "Arms", "Legs", "Joints", "Whole body", "Other"];

const emptyForm = {
  name: "", severity: 5, duration: "", bodyPart: "",
  description: "", triggers: "",
  recordedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
};

export default function SymptomsPage() {
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterResolved, setFilterResolved] = useState<boolean | null>(false);

  const fetchSymptoms = useCallback(async () => {
    setLoading(true);
    const url = filterResolved === null ? "/api/symptoms" : `/api/symptoms?resolved=${filterResolved}`;
    const res = await fetch(url);
    const data = await res.json();
    setSymptoms(data.symptoms || []);
    setLoading(false);
  }, [filterResolved]);

  useEffect(() => { fetchSymptoms(); }, [fetchSymptoms]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          triggers: formData.triggers ? formData.triggers.split(",").map(t => t.trim()).filter(Boolean) : [],
          recordedAt: formData.recordedAt,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Symptom logged!");
      setShowForm(false);
      setFormData(emptyForm);
      fetchSymptoms();
    } catch { toast.error("Failed to save symptom"); }
    finally { setSaving(false); }
  }

  async function markResolved(id: string) {
    const res = await fetch(`/api/symptoms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isResolved: true }),
    });
    if (res.ok) { toast.success("Marked as resolved!"); fetchSymptoms(); }
  }

  async function deleteSymptom(id: string) {
    if (!confirm("Delete this symptom?")) return;
    const res = await fetch(`/api/symptoms/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); fetchSymptoms(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-in">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Symptom Journal</h1>
          <p className="text-muted-foreground mt-1">Track symptoms and identify patterns over time</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" /> Log Symptom</button>
      </div>

      <div className="flex gap-2 animate-in animate-in-delay-1">
        {[{ label: "Active", value: false }, { label: "Resolved", value: true }, { label: "All", value: null }].map(f => (
          <button key={String(f.value)} onClick={() => setFilterResolved(f.value)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterResolved === f.value ? "bg-primary text-white" : "bg-secondary text-secondary-foreground"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-in max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>Log Symptom</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Symptom *</label>
                <input
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                  required className="form-input" placeholder="Describe your symptom"
                  list="common-symptoms"
                />
                <datalist id="common-symptoms">
                  {COMMON_SYMPTOMS.map(s => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Severity: <span className="font-bold text-primary">{formData.severity}/10</span> — {severityLabel(formData.severity)}</label>
                <input
                  type="range" min="1" max="10" value={formData.severity}
                  onChange={e => setFormData(p => ({ ...p, severity: parseInt(e.target.value) }))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, hsl(158,64%,35%) ${formData.severity * 10}%, hsl(150,15%,88%) ${formData.severity * 10}%)` }}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Mild</span><span>Moderate</span><span>Severe</span><span>Critical</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Duration</label>
                  <input value={formData.duration} onChange={e => setFormData(p => ({ ...p, duration: e.target.value }))} className="form-input" placeholder="e.g. 2 hours, 3 days" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Body Part</label>
                  <select value={formData.bodyPart} onChange={e => setFormData(p => ({ ...p, bodyPart: e.target.value }))} className="form-input">
                    <option value="">Select...</option>
                    {BODY_PARTS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="form-input h-16 resize-none" placeholder="Describe the symptom in detail..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Possible Triggers</label>
                <input value={formData.triggers} onChange={e => setFormData(p => ({ ...p, triggers: e.target.value }))} className="form-input" placeholder="e.g. stress, food, exercise (comma-separated)" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Date & Time</label>
                <input type="datetime-local" value={formData.recordedAt} onChange={e => setFormData(p => ({ ...p, recordedAt: e.target.value }))} className="form-input" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : "Log Symptom"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3 animate-in animate-in-delay-2">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-28 bg-secondary/50 rounded-2xl animate-pulse" />)
        ) : symptoms.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-border/50">
            <Stethoscope className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="font-medium">No symptoms logged</p>
            <p className="text-sm text-muted-foreground mt-1">Start tracking your symptoms for better health insights</p>
          </div>
        ) : symptoms.map(s => (
          <div key={s._id} className={`bg-white rounded-xl border shadow-sm p-5 transition-all ${s.isResolved ? "opacity-60 border-border/30" : "border-border/50 hover:shadow-md"}`}>
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${severityColor(s.severity)}`}>
                <span className="text-sm font-bold">{s.severity}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold">{s.name}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${severityColor(s.severity)}`}>{severityLabel(s.severity)}</span>
                  {s.isResolved && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Resolved</span>}
                </div>
                <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                  <span>{formatDateTime(s.recordedAt)}</span>
                  {s.duration && <span>⏱ {s.duration}</span>}
                  {s.bodyPart && <span>📍 {s.bodyPart}</span>}
                </div>
                {s.description && <p className="text-sm text-muted-foreground mt-1.5">{s.description}</p>}
                {s.triggers && s.triggers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {s.triggers.map((t, i) => (
                      <span key={i} className="text-xs bg-secondary px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-4 pt-3 border-t border-border/30">
              {!s.isResolved && (
                <button onClick={() => markResolved(s._id)} className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" /> Mark resolved
                </button>
              )}
              <button onClick={() => deleteSymptom(s._id)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive ml-auto">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
