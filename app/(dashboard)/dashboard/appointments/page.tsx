"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Calendar, Trash2, Edit2, Clock, MapPin, User } from "lucide-react";
import { toast } from "sonner";
import { format, isPast } from "date-fns";

const APPT_TYPES = ["checkup", "follow_up", "specialist", "emergency", "telemedicine", "lab", "other"];
const STATUSES = ["upcoming", "completed", "cancelled", "rescheduled"];
const typeColors: Record<string, string> = {
  checkup: "bg-emerald-50 text-emerald-700",
  follow_up: "bg-blue-50 text-blue-700",
  specialist: "bg-violet-50 text-violet-700",
  emergency: "bg-red-50 text-red-700",
  telemedicine: "bg-teal-50 text-teal-700",
  lab: "bg-amber-50 text-amber-700",
  other: "bg-secondary text-secondary-foreground",
};

interface Appointment {
  _id: string;
  doctorName: string;
  specialty?: string;
  clinic?: string;
  appointmentDate: string;
  duration?: number;
  type: string;
  status: string;
  reason?: string;
  notes?: string;
  location?: string;
}

const emptyForm = {
  doctorName: "", specialty: "", clinic: "",
  appointmentDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
  duration: "30", type: "checkup", status: "upcoming",
  reason: "", notes: "", location: "",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");

  const fetchAppts = useCallback(async () => {
    setLoading(true);
    const url = filterStatus ? `/api/appointments?status=${filterStatus}` : "/api/appointments";
    const res = await fetch(url);
    const data = await res.json();
    setAppointments(data.appointments || []);
    setLoading(false);
  }, [filterStatus]);

  useEffect(() => { fetchAppts(); }, [fetchAppts]);

  function openEdit(appt: Appointment) {
    setEditing(appt);
    setFormData({
      doctorName: appt.doctorName, specialty: appt.specialty || "",
      clinic: appt.clinic || "",
      appointmentDate: format(new Date(appt.appointmentDate), "yyyy-MM-dd'T'HH:mm"),
      duration: appt.duration?.toString() || "30",
      type: appt.type, status: appt.status,
      reason: appt.reason || "", notes: appt.notes || "", location: appt.location || "",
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
      const url = editing ? `/api/appointments/${editing._id}` : "/api/appointments";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, duration: parseInt(formData.duration) }),
      });
      if (!res.ok) throw new Error();
      toast.success(editing ? "Appointment updated!" : "Appointment added!");
      setShowForm(false);
      fetchAppts();
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  }

  async function deleteAppt(id: string) {
    if (!confirm("Delete this appointment?")) return;
    const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); fetchAppts(); }
  }

  async function updateStatus(appt: Appointment, status: string) {
    const res = await fetch(`/api/appointments/${appt._id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) { toast.success("Status updated"); fetchAppts(); }
  }

  const upcoming = appointments.filter(a => a.status === "upcoming" && !isPast(new Date(a.appointmentDate)));
  const past = appointments.filter(a => a.status !== "upcoming" || isPast(new Date(a.appointmentDate)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-in">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage your medical appointments and follow-ups</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add Appointment</button>
      </div>

      <div className="flex gap-2 flex-wrap animate-in animate-in-delay-1">
        <button onClick={() => setFilterStatus("")} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!filterStatus ? "bg-primary text-white" : "bg-secondary text-secondary-foreground"}`}>All</button>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${filterStatus === s ? "bg-primary text-white" : "bg-secondary text-secondary-foreground"}`}>{s.replace("_", " ")}</button>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-in max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>{editing ? "Edit Appointment" : "New Appointment"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Doctor Name *</label>
                  <input value={formData.doctorName} onChange={e => setFormData(p => ({ ...p, doctorName: e.target.value }))} required className="form-input" placeholder="Dr. Sarah Johnson" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Specialty</label>
                  <input value={formData.specialty} onChange={e => setFormData(p => ({ ...p, specialty: e.target.value }))} className="form-input" placeholder="e.g. Cardiology" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Clinic / Hospital</label>
                  <input value={formData.clinic} onChange={e => setFormData(p => ({ ...p, clinic: e.target.value }))} className="form-input" placeholder="City Medical Center" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Date & Time *</label>
                  <input type="datetime-local" value={formData.appointmentDate} onChange={e => setFormData(p => ({ ...p, appointmentDate: e.target.value }))} required className="form-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Duration (min)</label>
                  <input type="number" value={formData.duration} onChange={e => setFormData(p => ({ ...p, duration: e.target.value }))} className="form-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Type</label>
                  <select value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value }))} className="form-input">
                    {APPT_TYPES.map(t => <option key={t} value={t}>{t.replace("_", " ").replace(/^\w/, c => c.toUpperCase())}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Status</label>
                  <select value={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.value }))} className="form-input">
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace("_", " ").replace(/^\w/, c => c.toUpperCase())}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Location</label>
                  <input value={formData.location} onChange={e => setFormData(p => ({ ...p, location: e.target.value }))} className="form-input" placeholder="123 Health Street, City" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Reason for Visit</label>
                  <input value={formData.reason} onChange={e => setFormData(p => ({ ...p, reason: e.target.value }))} className="form-input" placeholder="Annual checkup, follow-up for..." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Notes</label>
                  <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} className="form-input h-16 resize-none" placeholder="Questions to ask, things to bring..." />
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

      {/* Upcoming */}
      {!filterStatus && upcoming.length > 0 && (
        <div className="animate-in animate-in-delay-2">
          <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: "var(--font-display)" }}>Upcoming</h2>
          <div className="space-y-3">
            {upcoming.map(appt => (
              <ApptCard key={appt._id} appt={appt} onEdit={() => openEdit(appt)} onDelete={() => deleteAppt(appt._id)} onStatusUpdate={updateStatus} />
            ))}
          </div>
        </div>
      )}

      {/* All / filtered list */}
      <div className="animate-in animate-in-delay-3">
        {!filterStatus && past.length > 0 && <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: "var(--font-display)" }}>Past & Others</h2>}
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-28 bg-secondary/50 rounded-2xl animate-pulse mb-3" />)
        ) : (filterStatus ? appointments : past).length === 0 && (!filterStatus ? upcoming.length === 0 : true) ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-border/50">
            <Calendar className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="font-medium">No appointments found</p>
            <p className="text-sm text-muted-foreground mt-1">Add your first appointment to stay on top of your health</p>
          </div>
        ) : (
          <div className="space-y-3">
            {(filterStatus ? appointments : past).map(appt => (
              <ApptCard key={appt._id} appt={appt} onEdit={() => openEdit(appt)} onDelete={() => deleteAppt(appt._id)} onStatusUpdate={updateStatus} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ApptCard({ appt, onEdit, onDelete, onStatusUpdate }: {
  appt: Appointment;
  onEdit: () => void;
  onDelete: () => void;
  onStatusUpdate: (appt: Appointment, status: string) => void;
}) {
  const statusColor: Record<string, string> = {
    upcoming: "bg-blue-50 text-blue-700",
    completed: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-700",
    rescheduled: "bg-amber-50 text-amber-700",
  };
  return (
    <div className="bg-white rounded-xl border border-border/50 p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center flex-shrink-0">
          <Calendar className="w-6 h-6 text-violet-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold">{appt.doctorName}</h3>
              {appt.specialty && <p className="text-sm text-muted-foreground">{appt.specialty}</p>}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusColor[appt.status]}`}>{appt.status}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${typeColors[appt.type]}`}>{appt.type.replace("_", " ")}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{format(new Date(appt.appointmentDate), "MMM d, yyyy 'at' h:mm a")}</span>
            {appt.duration && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{appt.duration} min</span>}
            {appt.clinic && <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{appt.clinic}</span>}
            {appt.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{appt.location}</span>}
          </div>
          {appt.reason && <p className="text-sm mt-1.5 text-muted-foreground">📋 {appt.reason}</p>}
        </div>
      </div>
      <div className="flex gap-3 mt-4 pt-3 border-t border-border/30">
        {appt.status === "upcoming" && (
          <button onClick={() => onStatusUpdate(appt, "completed")} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Mark completed</button>
        )}
        <button onClick={onEdit} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary ml-auto"><Edit2 className="w-3.5 h-3.5" />Edit</button>
        <button onClick={onDelete} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" />Delete</button>
      </div>
    </div>
  );
}
