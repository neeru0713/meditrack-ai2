import { describe, it, expect } from "vitest";
import { getVitalStatus, formatVitalValue, frequencyLabel, severityLabel, vitalLabel, cn } from "../lib/utils";

describe("getVitalStatus", () => {
  it("returns normal for healthy heart rate", () => {
    expect(getVitalStatus("heart_rate", 75)).toBe("normal");
  });
  it("returns warning for high heart rate", () => {
    expect(getVitalStatus("heart_rate", 105)).toBe("warning");
  });
  it("returns critical for dangerously high heart rate", () => {
    expect(getVitalStatus("heart_rate", 135)).toBe("critical");
  });
  it("returns normal for healthy BP", () => {
    expect(getVitalStatus("blood_pressure", 120, 80)).toBe("normal");
  });
  it("returns warning for elevated BP", () => {
    expect(getVitalStatus("blood_pressure", 135, 85)).toBe("warning");
  });
  it("returns critical for hypertensive crisis", () => {
    expect(getVitalStatus("blood_pressure", 185, 125)).toBe("critical");
  });
  it("returns normal for healthy O2 sat", () => {
    expect(getVitalStatus("oxygen_saturation", 98)).toBe("normal");
  });
  it("returns critical for dangerously low O2 sat", () => {
    expect(getVitalStatus("oxygen_saturation", 88)).toBe("critical");
  });
  it("returns warning for borderline temperature", () => {
    expect(getVitalStatus("temperature", 38.8)).toBe("warning");
  });
});

describe("formatVitalValue", () => {
  it("formats blood pressure with both values", () => {
    expect(formatVitalValue("blood_pressure", 120, 80, "mmHg")).toBe("120/80 mmHg");
  });
  it("formats single value vitals", () => {
    expect(formatVitalValue("heart_rate", 75, undefined, "bpm")).toBe("75 bpm");
  });
});

describe("frequencyLabel", () => {
  it("returns readable label", () => {
    expect(frequencyLabel("once_daily")).toBe("Once daily");
    expect(frequencyLabel("twice_daily")).toBe("Twice daily");
    expect(frequencyLabel("as_needed")).toBe("As needed");
  });
});

describe("severityLabel", () => {
  it("returns correct severity levels", () => {
    expect(severityLabel(1)).toBe("Mild");
    expect(severityLabel(5)).toBe("Significant");
    expect(severityLabel(8)).toBe("Severe");
    expect(severityLabel(10)).toBe("Critical");
  });
});

describe("vitalLabel", () => {
  it("returns human readable labels", () => {
    expect(vitalLabel("heart_rate")).toBe("Heart Rate");
    expect(vitalLabel("blood_pressure")).toBe("Blood Pressure");
    expect(vitalLabel("oxygen_saturation")).toBe("O₂ Saturation");
  });
});

describe("cn utility", () => {
  it("merges class names", () => {
    expect(cn("px-2", "py-2")).toBe("px-2 py-2");
  });
  it("handles conditional classes", () => {
    expect(cn("base", false && "no", true && "yes")).toBe("base yes");
  });
  it("deduplicates tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
