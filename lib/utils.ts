import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  const d = new Date(date);
  if (isToday(d)) return `Today, ${format(d, "h:mm a")}`;
  if (isYesterday(d)) return `Yesterday, ${format(d, "h:mm a")}`;
  if (isTomorrow(d)) return `Tomorrow, ${format(d, "h:mm a")}`;
  return format(d, "MMM d, yyyy");
}

export function formatDateTime(date: Date | string) {
  return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
}

export function timeAgo(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function getVitalStatus(type: string, value: number, value2?: number): "normal" | "warning" | "critical" {
  switch (type) {
    case "blood_pressure":
      if (!value2) return "normal";
      if (value >= 180 || value2 >= 120) return "critical";
      if (value >= 130 || value2 >= 80) return "warning";
      if (value < 90 || value2 < 60) return "warning";
      return "normal";
    case "heart_rate":
      if (value > 130 || value < 40) return "critical";
      if (value > 100 || value < 60) return "warning";
      return "normal";
    case "blood_glucose":
      if (value > 300 || value < 50) return "critical";
      if (value > 180 || value < 70) return "warning";
      return "normal";
    case "temperature":
      if (value > 40 || value < 35) return "critical";
      if (value > 38.5 || value < 36) return "warning";
      return "normal";
    case "oxygen_saturation":
      if (value < 90) return "critical";
      if (value < 95) return "warning";
      return "normal";
    default:
      return "normal";
  }
}

export function getStatusColor(status: "normal" | "warning" | "critical") {
  switch (status) {
    case "normal": return "text-emerald-600 bg-emerald-50";
    case "warning": return "text-amber-600 bg-amber-50";
    case "critical": return "text-red-600 bg-red-50";
  }
}

export function frequencyLabel(freq: string) {
  const map: Record<string, string> = {
    once_daily: "Once daily",
    twice_daily: "Twice daily",
    three_times_daily: "3× daily",
    four_times_daily: "4× daily",
    weekly: "Weekly",
    as_needed: "As needed",
    custom: "Custom",
  };
  return map[freq] || freq;
}

export function vitalLabel(type: string) {
  const map: Record<string, string> = {
    blood_pressure: "Blood Pressure",
    heart_rate: "Heart Rate",
    blood_glucose: "Blood Glucose",
    weight: "Weight",
    temperature: "Temperature",
    oxygen_saturation: "O₂ Saturation",
    respiratory_rate: "Respiratory Rate",
  };
  return map[type] || type;
}

export function formatVitalValue(type: string, value: number, value2?: number, unit?: string) {
  if (type === "blood_pressure" && value2) return `${value}/${value2} ${unit || "mmHg"}`;
  return `${value} ${unit || ""}`;
}

export function severityLabel(severity: number) {
  if (severity <= 2) return "Mild";
  if (severity <= 4) return "Moderate";
  if (severity <= 6) return "Significant";
  if (severity <= 8) return "Severe";
  return "Critical";
}

export function severityColor(severity: number) {
  if (severity <= 2) return "text-emerald-600 bg-emerald-50";
  if (severity <= 4) return "text-yellow-600 bg-yellow-50";
  if (severity <= 6) return "text-orange-600 bg-orange-50";
  if (severity <= 8) return "text-red-600 bg-red-50";
  return "text-red-800 bg-red-100";
}
