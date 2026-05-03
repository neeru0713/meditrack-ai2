"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Activity, Trash2, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime, getVitalStatus, vitalLabel, formatVitalValue } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { format } from "date-fns";

const VITAL_TYPES = [
  { value: "blood_pressure", label: "Blood Pressure", unit: "mmHg", hasValue2: true, placeholder: "Systolic", placeholder2: "Diastolic" },
  { value: "heart_rate", label: "Heart Rate", unit: "bpm", placeholder: "e.g. 75" },
  { value: "blood_glucose", label: "Blood Glucose", unit: "mg/dL", placeholder: "e.g. 95" },
  { value: "weight", label: "Weight", unit: "kg", placeholder: "e.g. 70" },
  { value: "temperature", label: "Temperature", unit: "°C", placeholder: "e.g. 37" },
  { value: "oxygen_saturation", label: "O₂ Saturation", unit: "%", placeholder: "e.g. 98" },
  { value: "respiratory_rate", label: "Respiratory Rate", unit: "breaths/min", placeholder: "e.g. 16" },
];

interface Vital {
  _id: string;
  type: string;
  value: number;
  value2?: number;
  unit: string;
  notes?: string;
  recordedAt: string;
}

export default function VitalsPage() {
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedType, setSelectedType] = useState("heart_rate");
  const [formData, setFormData] = useState({ value: "", value2: "", notes: "", recordedAt: new Date().toISOString().slice(0, 16) });
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState("");

  const fetchVitals = useCallback(async () => {
    setLoading(true);
    const url = filterType ? `/api/vitals?type=${filterType}&limit=30` : "/api/vitals?limit=30";
    const res = await fetch(url);
    const data = await res.json();
    setVitals(data.vitals || []);
    setLoading(false);
  }, [filterType]);

  useEffect(() => { fetchVitals(); }, [fetchVitals]);

  const currentType = VITAL_TYPES.find(t => t.value === selectedType)!;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.value) return;
    setSaving(true);
    try {
      const res = await fetch("/api/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          value: parseFloat(formData.value),
          value2: formData.value2 ? parseFloat(formData.value2) : undefined,
          unit: currentType.unit,
          notes: formData.notes,
          recordedAt: formData.recordedAt,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Vital logged successfully!");
      setShowForm(false);
      setFormData({ value: "", value2: "", notes: "", recordedAt: new Date().toISOString().slice(0, 16) });
      fetchVitals();
    } catch { toast.error("Failed to save vital"); }
    finally { setSaving(false); }
  }

  async function deleteVital(id: string) {
    if (!confirm("Delete this vital?")) return;
    const res = await fetch(`/api/vitals/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); fetchVitals(); }
    else toast.error("Failed to delete");
  }

  const chartData = vitals.filter(v => !filterType || v.type === filterType).slice(0, 20).reverse().map(v => ({
    date: format(new Date(v.recordedAt), "MMM d"),
    value: v.value,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-in">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Vital Signs</h1>
          <p className="text-muted-foreground mt-1">Track and monitor your key health metrics</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Log Vital
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap animate-in animate-in-delay-1">
        <button onClick={() => setFilterType("")} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!filterType ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}>
          All
        </button>
        {VITAL_TYPES.map(t => (
          <button key={t.value} onClick={() => setFilterType(t.value)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterType === t.value ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 animate-in animate-in-delay-1">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>{filterType ? vitalLabel(filterType) : "Latest Metric"} Trend</h2>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(158,64%,35%)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(158,64%,35%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(150,15%,92%)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(160,15%,50%)" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(160,15%,50%)" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(150,15%,88%)", fontSize: "12px" }} />
              <Area type="monotone" dataKey="value" stroke="hsl(158,64%,35%)" strokeWidth={2} fill="url(#grad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Add form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in">
            <h2 className="text-xl font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>Log Vital Sign</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Vital Type</label>
                <select value={selectedType} onChange={e => setSelectedType(e.target.value)} className="form-input">
                  {VITAL_TYPES.map(t => <option key={t.value} value={t.value}>{t.label} ({t.unit})</option>)}
                </select>
              </div>
              <div className={currentType.hasValue2 ? "grid grid-cols-2 gap-3" : ""}>
                <div>
                  <label className="block text-sm font-medium mb-1.5">{currentType.hasValue2 ? "Systolic" : `Value (${currentType.unit})`}</label>
                  <input type="number" step="0.1" value={formData.value} onChange={e => setFormData(p => ({ ...p, value: e.target.value }))} required className="form-input" placeholder={currentType.placeholder} />
                </div>
                {currentType.hasValue2 && (
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Diastolic</label>
                    <input type="number" step="0.1" value={formData.value2} onChange={e => setFormData(p => ({ ...p, value2: e.target.value }))} required className="form-input" placeholder={currentType.placeholder2} />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Date & Time</label>
                <input type="datetime-local" value={formData.recordedAt} onChange={e => setFormData(p => ({ ...p, recordedAt: e.target.value }))} className="form-input" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Notes (optional)</label>
                <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} className="form-input h-20 resize-none" placeholder="Any relevant context..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : "Log Vital"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vitals list */}
      <div className="space-y-3 animate-in animate-in-delay-2">
        {loading ? (
          Array(5).fill(0).map((_, i) => <div key={i} className="h-20 bg-secondary/50 rounded-2xl animate-pulse" />)
        ) : vitals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-border/50">
            <Activity className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="font-medium">No vitals logged yet</p>
            <p className="text-sm text-muted-foreground mt-1">Click "Log Vital" to start tracking your health metrics</p>
          </div>
        ) : vitals.map((v) => {
          const status = getVitalStatus(v.type, v.value, v.value2);
          return (
            <div key={v._id} className="flex items-center gap-4 bg-white rounded-xl border border-border/50 p-4 hover:shadow-sm transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                <Activity className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{vitalLabel(v.type)}</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(v.recordedAt)}</p>
                {v.notes && <p className="text-xs text-muted-foreground mt-0.5 italic">{v.notes}</p>}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{formatVitalValue(v.type, v.value, v.value2, v.unit)}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${status === "normal" ? "bg-emerald-50 text-emerald-700" : status === "warning" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                  {status === "normal" ? "Normal" : status === "warning" ? "Monitor" : "Critical"}
                </span>
              </div>
              <button onClick={() => deleteVital(v._id)} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-lg transition-colors ml-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
