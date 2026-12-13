"use client";

import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNaira } from "@/lib/money";

/*
 * Sales (bars) and profit (line) per day, week or month. Both in naira, so one axis.
 * Neutral marks; the bar under the pointer turns the accent colour. Colours come from CSS
 * variables so the chart follows the admin's light or dark theme.
 */

export type SalesPoint = { label: string; revenue: number; profit: number; orders: number; uncosted: number };

function compact(n: number) {
  const abs = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (abs >= 1_000_000) return `${sign}₦${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}m`;
  if (abs >= 1_000) return `${sign}₦${Math.round(abs / 1_000)}k`;
  return `${sign}₦${abs}`;
}

export function SalesChart({
  data,
  showProfit = true,
  height = 288,
}: {
  data: SalesPoint[];
  showProfit?: boolean;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <figure>
      <ul className="text-muted flex flex-wrap gap-5 text-[13px]" aria-label="Legend">
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-(--chart-bar)" aria-hidden />
          Sales
        </li>
        {showProfit && (
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-3.5 rounded-full bg-(--chart-line)" aria-hidden />
            Profit
          </li>
        )}
      </ul>
      <div
        className="mt-4"
        style={{ height }}
        role="img"
        aria-label="Sales chart. The same numbers are in the table."
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
            onMouseMove={(s) =>
              setHover(typeof s?.activeTooltipIndex === "number" ? s.activeTooltipIndex : null)
            }
            onMouseLeave={() => setHover(null)}
          >
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              tick={{ fill: "var(--fg-muted)", fontSize: 11 }}
              minTickGap={18}
            />
            <YAxis
              tickFormatter={compact}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--fg-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
              width={52}
            />
            <Tooltip
              cursor={false}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as SalesPoint;
                return (
                  <div className="border-hairline bg-surface text-fg rounded-lg border px-3 py-2.5 text-[13px] shadow-[0_8px_24px_-8px_rgb(9_9_11/0.25)]">
                    <p className="font-medium">{label}</p>
                    <p className="mt-1.5 flex items-center gap-2">
                      <span className="size-2 rounded-[2px] bg-(--chart-bar)" aria-hidden />
                      Sales <span className="num ml-auto pl-4">{formatNaira(p.revenue)}</span>
                    </p>
                    {showProfit && (
                      <p className="mt-0.5 flex items-center gap-2">
                        <span className="h-0.5 w-2 rounded-full bg-(--chart-line)" aria-hidden />
                        Profit <span className="num ml-auto pl-4">{formatNaira(p.profit)}</span>
                      </p>
                    )}
                    <p className="text-muted mt-1.5 text-xs">
                      {p.orders} paid order{p.orders === 1 ? "" : "s"}
                      {showProfit && p.uncosted > 0 && `, ${p.uncosted} without costs`}
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="revenue"
              name="Sales"
              maxBarSize={22}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={i === hover ? "var(--accent)" : "var(--chart-bar)"} />
              ))}
            </Bar>
            {showProfit && (
              <Line
                dataKey="profit"
                name="Profit"
                type="monotone"
                stroke="var(--chart-line)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: "var(--bg)", strokeWidth: 2, fill: "var(--chart-line)" }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
