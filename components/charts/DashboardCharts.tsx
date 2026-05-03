"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

interface Props {
  data: { date: string; value: number }[];
}

export default function DashboardCharts({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
        No heart rate data yet. Log your first vital!
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(158, 64%, 35%)" stopOpacity={0.2} />
            <stop offset="95%" stopColor="hsl(158, 64%, 35%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 15%, 92%)" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(160, 15%, 50%)" }} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "hsl(160, 15%, 50%)" }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: "#fff",
            border: "1px solid hsl(150, 15%, 88%)",
            borderRadius: "12px",
            fontSize: "12px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
          }}
          formatter={(val) => [`${val} bpm`, "Heart Rate"]}
        />
        <Area type="monotone" dataKey="value" stroke="hsl(158, 64%, 35%)" strokeWidth={2} fill="url(#colorValue)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
