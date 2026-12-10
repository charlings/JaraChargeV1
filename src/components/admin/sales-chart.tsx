"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNaira } from "@/lib/money";

/* Sales (bars) and profit (line) per day, week or month. Both in naira, so one axis. */

const SALES = "#3978f6";
const PROFIT = "#f47230";
const INK = "#0f1b2b";
const MUTED = "#5f6e80";
const GRID = "#e3e8ef";

export type SalesPoint = { label: string; revenue: number; profit: number; orders: number; uncosted: number };

function compact(n: number) {
  const abs = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (abs >= 1_000_000) return `${sign}₦${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}m`;
  if (abs >= 1_000) return `${sign}₦${Math.round(abs / 1_000)}k`;
  return `${sign}₦${abs}`;
}

export function SalesChart({ data }: { data: SalesPoint[] }) {
  return (
    <figure>
      <ul className="text-ink/85 flex flex-wrap gap-5 text-sm" aria-label="Legend">
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[3px]" style={{ background: SALES }} aria-hidden />
          Sales
        </li>
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full" style={{ background: PROFIT }} aria-hidden />
          Profit
        </li>
      </ul>
      <div
        className="mt-4 h-72"
        role="img"
        aria-label="Sales and profit chart. The same numbers are in the table below."
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: GRID }}
              tick={{ fill: MUTED, fontSize: 12 }}
              minTickGap={16}
            />
            <YAxis
              tickFormatter={compact}
              tickLine={false}
              axisLine={false}
              tick={{ fill: MUTED, fontSize: 12 }}
              width={56}
            />
            <Tooltip
              cursor={{ fill: "rgb(15 27 43 / 0.05)" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as SalesPoint;
                return (
                  <div className="rounded-control border-line border bg-white px-3 py-2 text-sm shadow-lg">
                    <p className="font-semibold" style={{ color: INK }}>
                      {label}
                    </p>
                    <p className="mt-1 flex items-center gap-2">
                      <span className="size-2.5 rounded-[2px]" style={{ background: SALES }} aria-hidden />
                      Sales {formatNaira(p.revenue)}
                      <span className="text-slate">
                        ({p.orders} order{p.orders === 1 ? "" : "s"})
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="h-0.5 w-2.5 rounded-full" style={{ background: PROFIT }} aria-hidden />
                      Profit {formatNaira(p.profit)}
                    </p>
                    {p.uncosted > 0 && (
                      <p className="text-slate mt-1 text-xs">
                        {p.uncosted} order{p.uncosted === 1 ? "" : "s"} without costs left out of profit
                      </p>
                    )}
                  </div>
                );
              }}
            />
            <Bar
              dataKey="revenue"
              name="Sales"
              fill={SALES}
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
            <Line
              dataKey="profit"
              name="Profit"
              type="monotone"
              stroke={PROFIT}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
