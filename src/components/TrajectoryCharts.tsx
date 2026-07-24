/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog, VitalThresholds } from '../types';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Area,
} from 'recharts';
import { TrendingUp, Activity, ShieldAlert, Heart } from 'lucide-react';

interface TrajectoryChartsProps {
  logs: DailyLog[];
  thresholds: VitalThresholds;
}

type TabType = 'pain-mobility' | 'temperature' | 'cardiovascular';

export default function TrajectoryCharts({ logs, thresholds }: TrajectoryChartsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('pain-mobility');

  // Format data for Recharts
  const chartData = [...logs]
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((log) => ({
      ...log,
      displayName: `Day ${log.dayNumber}`,
      bloodPressure: `${log.systolic}/${log.diastolic}`,
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white text-[#1A1A1A] p-3.5 border-2 border-[#1A1A1A] shadow-[4px_4px_0px_#1A1A1A] max-w-xs text-xs space-y-1.5 font-mono">
          <p className="font-bold border-b border-[#1A1A1A]/20 pb-1 mb-1">{label.toUpperCase()}</p>
          {payload.map((p: any, idx: number) => {
            const val = p.value;
            const name = p.name;
            const color = p.color || p.stroke || p.fill;
            return (
              <div key={idx} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-[#1A1A1A]/75 font-medium">
                  <span className="w-2 h-2 shrink-0 border border-[#1A1A1A]" style={{ backgroundColor: color }}></span>
                  {name}:
                </span>
                <span className="font-bold">{val}</span>
              </div>
            );
          })}
          {payload[0]?.payload?.journalNotes && (
            <div className="border-t border-[#1A1A1A]/20 pt-1.5 mt-1 text-[10px] text-[#1A1A1A]/60 italic max-w-44 line-clamp-2 font-serif">
              Note: "{payload[0].payload.journalNotes}"
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div id="trajectory-charts-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-6">
      {/* Header with Selector Tab buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#1A1A1A]" />
            <h3 className="font-serif italic text-2xl text-[#1A1A1A]">Biometric Trajectory Analytics</h3>
          </div>
          <p className="text-xs uppercase tracking-widest text-[#1A1A1A]/60 font-mono mt-1">Continuous trend lines vs active clinical guardrails</p>
        </div>

        {/* Tab Controls */}
        <div className="flex border border-[#1A1A1A] p-0.5 bg-[#F1EFEC] shrink-0 font-mono uppercase tracking-[0.1em] text-[9px] font-bold">
          <button
            onClick={() => setActiveTab('pain-mobility')}
            type="button"
            className={`px-3 py-1.5 cursor-pointer transition-all ${
              activeTab === 'pain-mobility'
                ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_rgba(26,26,26,0.15)]'
                : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
            }`}
          >
            Pain & Mobility
          </button>
          <button
            onClick={() => setActiveTab('temperature')}
            type="button"
            className={`px-3 py-1.5 cursor-pointer transition-all ${
              activeTab === 'temperature'
                ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_rgba(26,26,26,0.15)]'
                : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
            }`}
          >
            Temperature
          </button>
          <button
            onClick={() => setActiveTab('cardiovascular')}
            type="button"
            className={`px-3 py-1.5 cursor-pointer transition-all ${
              activeTab === 'cardiovascular'
                ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_rgba(26,26,26,0.15)]'
                : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
            }`}
          >
            Cardio Trends
          </button>
        </div>
      </div>

      {/* Render selected chart */}
      <div className="h-[280px] w-full font-mono">
        {chartData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <Activity className="w-8 h-8 text-[#1A1A1A]/30 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/50">No logging records found</span>
          </div>
        ) : activeTab === 'pain-mobility' ? (
          /* Dual Axis Pain & Mobility */
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1A1A1A" strokeOpacity={0.1} vertical={false} />
              <XAxis dataKey="displayName" tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }} axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }} tickLine={false} />
              <YAxis
                yAxisId="left"
                domain={[0, 10]}
                tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }}
                tickLine={false}
                label={{ value: 'PAIN LEVEL (0-10)', angle: -90, position: 'insideLeft', style: { fill: '#1A1A1A', fontSize: 9, fontWeight: 'bold', fontFamily: 'monospace' } }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }}
                tickLine={false}
                label={{ value: 'MOBILITY (MINS)', angle: 90, position: 'insideRight', style: { fill: '#1A1A1A', fontSize: 9, fontWeight: 'bold', fontFamily: 'monospace' } }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="square" wrapperStyle={{ fontSize: 10, textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 'bold' }} />
              <Area yAxisId="right" type="monotone" dataKey="mobilityMinutes" fill="#E5E3DF" stroke="#1A1A1A" strokeWidth={1} name="Mobility Time" />
              <Line yAxisId="left" type="monotone" dataKey="painLevel" stroke="#B91C1C" strokeWidth={2.5} activeDot={{ r: 5, strokeWidth: 1, stroke: '#1A1A1A' }} name="Pain Level" />
            </ComposedChart>
          </ResponsiveContainer>
        ) : activeTab === 'temperature' ? (
          /* Temperature trend with threshold line */
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1A1A1A" strokeOpacity={0.1} vertical={false} />
              <XAxis dataKey="displayName" tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }} axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }} tickLine={false} />
              <YAxis
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
                tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }}
                tickLine={false}
                label={{ value: 'CORE TEMP (°F)', angle: -90, position: 'insideLeft', style: { fill: '#1A1A1A', fontSize: 9, fontWeight: 'bold', fontFamily: 'monospace' } }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="square" wrapperStyle={{ fontSize: 10, textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 'bold' }} />
              <ReferenceLine
                y={thresholds.tempMax}
                stroke="#B91C1C"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                label={{ value: `ALERT CEILING (${thresholds.tempMax}°F)`, fill: '#B91C1C', fontSize: 8, position: 'top', fontFamily: 'monospace', fontWeight: 'bold' }}
              />
              <Line type="monotone" dataKey="temp" stroke="#1A1A1A" strokeWidth={2.5} activeDot={{ r: 5, strokeWidth: 1 }} name="Measured Temp" />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          /* Cardiovascular Trends: Heart Rate, Systolic/Diastolic BP */
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1A1A1A" strokeOpacity={0.1} vertical={false} />
              <XAxis dataKey="displayName" tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }} axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }} tickLine={false} />
              <YAxis
                domain={['dataMin - 10', 'dataMax + 10']}
                tick={{ fill: '#1A1A1A', fontSize: 9, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#1A1A1A', strokeWidth: 1 }}
                tickLine={false}
                label={{ value: 'HR (BPM) / BP (MMHG)', angle: -90, position: 'insideLeft', style: { fill: '#1A1A1A', fontSize: 9, fontWeight: 'bold', fontFamily: 'monospace' } }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="square" wrapperStyle={{ fontSize: 10, textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 'bold' }} />
              <ReferenceLine
                y={thresholds.hrMax}
                stroke="#1A1A1A"
                strokeWidth={1}
                strokeDasharray="3 3"
                label={{ value: `HR MAX (${thresholds.hrMax})`, fill: '#1A1A1A', fontSize: 8, position: 'insideBottomRight', fontFamily: 'monospace' }}
              />
              <ReferenceLine
                y={thresholds.hrMin}
                stroke="#1A1A1A"
                strokeWidth={1}
                strokeDasharray="3 3"
                label={{ value: `HR MIN (${thresholds.hrMin})`, fill: '#1A1A1A', fontSize: 8, position: 'insideTopRight', fontFamily: 'monospace' }}
              />
              <Line type="monotone" dataKey="systolic" stroke="#1A1A1A" strokeWidth={2} name="Systolic BP" />
              <Line type="monotone" dataKey="diastolic" stroke="#4B5563" strokeWidth={1.5} name="Diastolic BP" />
              <Line type="monotone" dataKey="heartRate" stroke="#B91C1C" strokeWidth={2} activeDot={{ r: 5 }} name="Pulse rate" />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Chart clinical context footers */}
      <div className="mt-6 flex flex-col sm:flex-row items-start gap-3 bg-[#F1EFEC] p-4 border border-[#1A1A1A]">
        <Activity className="w-4 h-4 text-[#1A1A1A] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[#1A1A1A]/80 leading-relaxed font-sans">
          {activeTab === 'pain-mobility' && (
            <><strong>Clinical Insight:</strong> Normal recovery demonstrates an inverse correlation. If pain increases concurrently with a drop in daily movement, it may indicate swelling, localized joint stress, or wound irritation.</>
          )}
          {activeTab === 'temperature' && (
            <><strong>Clinical Insight:</strong> Normal diurnal temperature variations occur. A sustained spike over {thresholds.tempMax}°F requires evaluation for surgical-site infections, deep lung congestion, or inflammatory responses.</>
          )}
          {activeTab === 'cardiovascular' && (
            <><strong>Clinical Insight:</strong> Persistent resting heart rates above {thresholds.hrMax} bpm (tachycardia) or blood pressure outside target lanes can indicate severe dehydration, uncontrolled post-operative pain, or drug reactions.</>
          )}
        </p>
      </div>
    </div>
  );
}
