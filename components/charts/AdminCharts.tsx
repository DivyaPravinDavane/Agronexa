'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatINR } from '@/lib/format';

export function WeeklyAgentsBarChart({
  data,
}: {
  data: { week: string; agents: number }[];
}) {
  return (
    <div className="w-full h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EFE6" />
          <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4B5563' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E5EFE6',
              boxShadow: '0 4px 20px rgba(31,138,62,0.08)',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="agents" name="New Agents" fill="#1F8A3E" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersVsCommissionLineChart({
  data,
}: {
  data: { month: string; ordersValue: number; commission: number }[];
}) {
  return (
    <div className="w-full h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EFE6" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4B5563' }} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#6B7280' }}
            tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
          />
          <Tooltip
            formatter={(val: number, name: string) => [formatINR(val), name]}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E5EFE6',
              boxShadow: '0 4px 20px rgba(31,138,62,0.08)',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="ordersValue"
            name="Order GMV"
            stroke="#1B7A38"
            strokeWidth={2.5}
            dot={{ r: 3.5 }}
          />
          <Line
            type="monotone"
            dataKey="commission"
            name="Commission"
            stroke="#F59E0B"
            strokeWidth={2.5}
            dot={{ r: 3.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
