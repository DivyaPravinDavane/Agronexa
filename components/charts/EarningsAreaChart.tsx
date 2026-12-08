'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { EarningsChartPoint } from '@/types';
import { formatINR } from '@/lib/format';

interface CustomDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  totalLength: number;
}

function CustomPointDot({ cx, cy, index, totalLength }: CustomDotProps) {
  if (cx === undefined || cy === undefined || index === undefined) return null;
  const isLast = index === totalLength - 1;
  if (isLast) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill="#FFFFFF"
        stroke="#1F8A3E"
        strokeWidth={2.5}
      />
    );
  }
  return <circle cx={cx} cy={cy} r={4} fill="#1F8A3E" stroke="#FFFFFF" strokeWidth={1.5} />;
}

export default function EarningsAreaChart({
  data,
}: {
  data: EarningsChartPoint[];
}) {
  return (
    <div className="w-full h-[200px] sm:h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 12, right: 12, left: -12, bottom: 0 }}
        >
          <defs>
            <linearGradient id="agriEarningsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E9E4F" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#2E9E4F" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E5EFE6"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#4B5563', fontSize: 12, fontWeight: 500 }}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            tickFormatter={(v: number) =>
              v === 0 ? '0' : v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`
            }
            domain={[0, (dataMax: number) => Math.max(20000, Math.ceil(dataMax / 5000) * 5000)]}
          />
          <Tooltip
            cursor={{ stroke: '#8FCE9C', strokeWidth: 1.5, strokeDasharray: '4 4' }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as EarningsChartPoint;
              return (
                <div className="rounded-xl bg-white border border-border shadow-soft-lg px-3.5 py-2.5 text-xs space-y-1">
                  <p className="font-bold text-ink-900">{label} 2026</p>
                  <p className="text-primary-800 font-extrabold text-sm">
                    Total: {formatINR(point.earnings)}
                  </p>
                  <p className="text-ink-600">
                    Orders: {formatINR(point.orders)} • Reg:{' '}
                    {formatINR(point.registrations)}
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="earnings"
            stroke="#1F8A3E"
            strokeWidth={2.5}
            fill="url(#agriEarningsFill)"
            animationDuration={750}
            dot={(props) => (
              <CustomPointDot
                key={props.index}
                cx={props.cx}
                cy={props.cy}
                index={props.index}
                totalLength={data.length}
              />
            )}
            activeDot={{ r: 6, fill: '#1B7A38', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
