"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Pill, Trash2, Edit2, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDate, frequencyLabel } from "@/lib/utils";
import { format } from "date-fns";

const FREQUENCIES = [
  { value: "once_daily", label: "Once daily" },
  { value: "twice_daily", label: "Twice daily" },
  { value: "three_times_daily", label: "3× daily" },
  { value: "four_times_daily", label: "4× daily" },
  { value: "weekly", label: "Weekly" },
  { value: "as_needed", label: "As needed" },
  { value: "custom", label: "Custom" },
];

interface Medication {
  _id: string;
  name: string;
  dosage: string;
  frequency: string;
  customFrequency?: string;
  startDate: string;
  endDate?: string;
  prescribedBy?: string;
  purpose?: string;
  notes?: string;
  isActive: boolean;
  pillsRemaining?: number;
  refillDate?: string;
}

const emptyForm = {
  name: "", dosage: "", frequency: "once_daily", customFrequency: "",
  startDate: format(new Date(), "yyyy-MM-dd"), endDate: "",
  prescribedBy: "", purpose: "", notes: "", isActive: true,
  pillsRemaining: "", refillDate: "",
};

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  const fetchMeds = useCallback(async () => {
    setLoading(true);
    const url = filterActive === null ? "/api/medications" : `/api/medications?active=${filterActive}`;
    const res = await fetch(url);
    const data = await res.json();
    setMedications(data.medications || []);
    setLoading(false);
  }, [filterActive]);

  useEffect(() => { fetchMeds(); }, [fetchMeds]);

  function openEdit(med: Medication) {
    setEditing(med);
    setFormData({
      name: med.name, dosage: med.dosage, frequency: med.frequency,
      customFrequency: med.customFrequency || "",
      startDate: format(new Date(med.startDate), "yyyy-MM-dd"),
      endDate: med.endDate ? format(new Date(med.endDate), "yyyy-MM-dd") : "",
      prescribedBy: med.prescribedBy || "", purpose: med.purpose || "",
      notes: med.notes || "", isActive: med.isActive,
      pillsRemaining: med.pillsRemaining?.toString() || "",
      refillDate: med.refillDate ? format(new Date(med.refillDate), "yyyy-MM-dd") : "",
    });
    setShowForm(true);
  }

  function openAdd() {
    setEditing(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        pillsRemaining: formData.pillsRemaining ? parseInt(formData.pillsRemaining) : undefined,
        endDate: formData.endDate || undefined,
        refillDate: formData.refillDate || undefined,
      };
      const url = editing ? `/api/medications/${editing._id}` : "/api/medications";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      toast.success(editing ? "Medication updated!" : "Medication added!");
      setShowForm(false);
      fetchMeds();
    } catch { toast.error("Failed to save medication"); }
    finally { setSaving(false); }
  }

  async function deleteMed(id: string) {
    if (!confirm("Delete this medication?")) return;
    const res = await fetch(`/api/medications/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); fetchMeds(); }
    else toast.error("Failed to delete");
  }

  async function toggleActive(med: Medication) {
    const res = await fetch(`/api/medications/${med._id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !med.isActive }),
    });
    if (res.ok) { toast.success(med.isActive ? "Marked inactive" : "Marked active"); fetchMeds(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-in">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Medications</h1>
          <p className="text-muted-foreground mt-1">Manage your medication schedule and dosages</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add Medication</button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 animate-in animate-in-delay-1">
        {[{ label: "All", value: null }, { label: "Active", value: true }, { label: "Inactive", value: false }].map(f => (
          <button key={String(f.value)} onClick={() => setFilterActive(f.value)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterActive === f.value ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-in max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>{editing ? "Edit Medication" : "Add Medication"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Medication Name *</label>
                  <input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required className="form-input" placeholder="e.g. Metformin" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Dosage *</label>
                  <input value={formData.dosage} onChange={e => setFormData(p => ({ ...p, dosage: e.target.value }))} required className="form-input" placeholder="e.g. 500mg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Frequency *</label>
                  <select value={formData.frequency} onChange={e => setFormData(p => ({ ...p, frequency: e.target.value }))} className="form-input">
                    {FREQUENCIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </div>
                {formData.frequency === "custom" && (
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1.5">Custom Frequency</label>
                    <input value={formData.customFrequency} onChange={e => setFormData(p => ({ ...p, customFrequency: e.target.value }))} className="form-input" placeholder="e.g. Every 8 hours" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1.5">Start Date *</label>
                  <input type="date" value={formData.startDate} onChange={e => setFormData(p => ({ ...p, startDate: e.target.value }))} required className="form-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">End Date</label>
                  <input type="date" value={formData.endDate} onChange={e => setFormData(p => ({ ...p, endDate: e.target.value }))} className="form-input" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Purpose</label>
                  <input value={formData.purpose} onChange={e => setFormData(p => ({ ...p, purpose: e.target.value }))} className="form-input" placeholder="e.g. Type 2 diabetes management" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Prescribed By</label>
                  <input value={formData.prescribedBy} onChange={e => setFormData(p => ({ ...p, prescribedBy: e.target.value }))} className="form-input" placeholder="Doctor name" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Pills Remaining</label>
                  <input type="number" value={formData.pillsRemaining} onChange={e => setFormData(p => ({ ...p, pillsRemaining: e.target.value }))} className="form-input" placeholder="e.g. 30" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Refill Date</label>
                  <input type="date" value={formData.refillDate} onChange={e => setFormData(p => ({ ...p, refillDate: e.target.value }))} className="form-input" />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData(p => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4 rounded" />
                  <label htmlFor="isActive" className="text-sm font-medium">Currently active</label>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Notes</label>
                  <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} className="form-input h-16 resize-none" placeholder="Additional notes..." />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editing ? "Update" : "Add"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in animate-in-delay-2">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-36 bg-secondary/50 rounded-2xl animate-pulse" />)
        ) : medications.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-border/50">
            <Pill className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="font-medium">No medications found</p>
            <p className="text-sm text-muted-foreground mt-1">Add your first medication to get started</p>
          </div>
        ) : medications.map(med => (
          <div key={med._id} className="bg-white rounded-2xl border border-border/50 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${med.isActive ? "bg-blue-50" : "bg-secondary"}`}>
                  <Pill className={`w-5 h-5 ${med.isActive ? "text-blue-600" : "text-muted-foreground"}`} />
                </div>
                <div>
                  <h3 className="font-semibold">{med.name}</h3>
                  <p className="text-sm text-muted-foreground">{med.dosage} · {frequencyLabel(med.frequency)}</p>
                </div>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${med.isActive ? "bg-emerald-50 text-emerald-700" : "bg-secondary text-muted-foreground"}`}>
                {med.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            {med.purpose && <p className="text-sm text-muted-foreground mb-2">📋 {med.purpose}</p>}
            {med.prescribedBy && <p className="text-sm text-muted-foreground mb-2">👨‍⚕️ Dr. {med.prescribedBy}</p>}
            <p className="text-xs text-muted-foreground">Started {formatDate(med.startDate)}</p>
            {med.pillsRemaining !== undefined && (
              <p className={`text-xs mt-1 font-medium ${med.pillsRemaining <= 7 ? "text-amber-600" : "text-muted-foreground"}`}>
                {med.pillsRemaining <= 7 ? "⚠️ " : ""}{med.pillsRemaining} pills remaining
              </p>
            )}
            <div className="flex gap-2 mt-4 pt-3 border-t border-border/30">
              <button onClick={() => toggleActive(med)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {med.isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                {med.isActive ? "Deactivate" : "Activate"}
              </button>
              <button onClick={() => openEdit(med)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors ml-auto">
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button onClick={() => deleteMed(med._id)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
