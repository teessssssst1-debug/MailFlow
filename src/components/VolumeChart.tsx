import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface VolumePoint {
  day: string;
  emails: number;
}

function formatCount(value: number): string {
  return value.toLocaleString();
}

export function VolumeChart({ data }: { data: VolumePoint[] }) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-border"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12 }}
            className="fill-muted-foreground"
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="fill-muted-foreground"
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${(v as number) / 1000}k`}
          />
          <Tooltip
            formatter={(value) => [formatCount(value as number), "Emails"]}
            contentStyle={{
              borderRadius: "0.625rem",
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 13,
            }}
            cursor={{ fill: "var(--muted)", opacity: 0.4 }}
          />
          <Bar dataKey="emails" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
