"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const SERIES = [
  { key: "inquiries", name: "Inquiries received", color: "#6d34f2" },
  { key: "answered", name: "Answered", color: "#1c9fd6" },
] as const;

export function ResponseChart({
  data,
}: {
  data: { day: string; inquiries: number; answered: number }[];
}) {
  return (
    <figure>
      <ul className="text-ink-soft mb-2 flex gap-4 text-[13px]">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 600, height: 224 }}
        >
          <BarChart
            accessibilityLayer={false}
            data={data}
            barGap={2}
            margin={{ top: 4, right: 0, bottom: 0, left: -28 }}
          >
            <CartesianGrid vertical={false} stroke="#e4e7ec" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={{ stroke: "#cfd4dc" }}
              minTickGap={20}
              tick={{ fontSize: 12, fill: "#5f6b7e" }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#5f6b7e" }}
            />
            <Tooltip
              cursor={{ fill: "#f0f2f5" }}
              contentStyle={{ borderRadius: 8, borderColor: "#e4e7ec", fontSize: 13 }}
              itemStyle={{ color: "#122033" }}
            />
            {SERIES.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name}
                fill={s.color}
                radius={[3, 3, 0, 0]}
                maxBarSize={16}
                isAnimationActive="auto"
                animationDuration={700}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Inquiries received and answered</caption>
        <thead>
          <tr>
            <th>Period starting</th>
            <th>Received</th>
            <th>Answered</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <th>{d.day}</th>
              <td>{d.inquiries}</td>
              <td>{d.answered}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
