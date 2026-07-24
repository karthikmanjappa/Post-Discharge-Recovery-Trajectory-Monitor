/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TrajectoryAnalysis, TrajectoryStatus } from '../types';
import { ShieldCheck, ShieldAlert, CheckCircle, Flame, MessageSquarePlus, RefreshCw, AlertTriangle, PhoneCall, Sparkles } from 'lucide-react';

interface AiAnalysisViewProps {
  analysis: TrajectoryAnalysis | null;
  isLoading: boolean;
  onTriggerAnalysis: () => void;
  isFallback: boolean;
  hasLogs: boolean;
}

export default function AiAnalysisView({
  analysis,
  isLoading,
  onTriggerAnalysis,
  isFallback,
  hasLogs,
}: AiAnalysisViewProps) {

  // Get status color configuration
  const getStatusConfig = (status: TrajectoryStatus) => {
    switch (status) {
      case 'ON_TRACK':
        return {
          banner: 'bg-[#F1EFEC] border-[#1A1A1A] text-[#1A1A1A]',
          badge: 'bg-[#1A1A1A] text-white',
          icon: <ShieldCheck className="w-5 h-5 text-[#1A1A1A]" />,
          accentText: 'text-[#1A1A1A]',
        };
      case 'SLIGHT_PLATEAU':
        return {
          banner: 'bg-amber-50/70 border-amber-600 text-amber-900',
          badge: 'bg-amber-700 text-white',
          icon: <AlertTriangle className="w-5 h-5 text-amber-700" />,
          accentText: 'text-amber-800',
        };
      case 'DEVIATION_WARNING':
        return {
          banner: 'bg-orange-50/70 border-orange-600 text-orange-900',
          badge: 'bg-orange-700 text-white',
          icon: <AlertTriangle className="w-5 h-5 text-orange-700" />,
          accentText: 'text-orange-800',
        };
      case 'CRITICAL_ACTION':
        return {
          banner: 'bg-rose-50/70 border-rose-600 text-rose-950',
          badge: 'bg-rose-700 text-white',
          icon: <Flame className="w-5 h-5 text-rose-700" />,
          accentText: 'text-rose-700',
        };
      default:
        return {
          banner: 'bg-[#F1EFEC] border-[#1A1A1A] text-[#1A1A1A]',
          badge: 'bg-[#1A1A1A] text-white',
          icon: <ShieldCheck className="w-5 h-5 text-[#1A1A1A]" />,
          accentText: 'text-[#1A1A1A]',
        };
    }
  };

  const statusConfig = analysis ? getStatusConfig(analysis.status) : null;

  // Render loading state
  if (isLoading) {
    return (
      <div id="ai-analysis-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-8 flex flex-col items-center justify-center min-h-[380px] text-center">
        <div className="mb-6">
          <div className="w-14 h-14 border-2 border-[#1A1A1A] flex items-center justify-center text-[#1A1A1A] bg-[#F1EFEC] shadow-[3px_3px_0px_#1A1A1A]">
            <RefreshCw className="w-6 h-6 text-[#1A1A1A] animate-spin" />
          </div>
        </div>
        <h4 className="font-serif italic text-2xl text-[#1A1A1A] mb-2">Analyzing Clinical Recovery Trajectory...</h4>
        <p className="text-xs text-[#1A1A1A]/70 max-w-sm leading-relaxed font-sans">
          Gemini Clinical Agent is processing physiological trends, checking adherence, and cross-referencing your baseline discharge plan...
        </p>
      </div>
    );
  }

  // Render empty state
  if (!analysis) {
    return (
      <div id="ai-analysis-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-8 flex flex-col items-center justify-center min-h-[380px] text-center">
        <div className="w-12 h-12 border border-[#1A1A1A] bg-[#F1EFEC] flex items-center justify-center text-[#1A1A1A] mb-4">
          <Sparkles className="w-5 h-5" />
        </div>
        <h4 className="font-serif italic text-2xl text-[#1A1A1A] mb-2">AI Recovery Trajectory Engine</h4>
        <p className="text-xs text-[#1A1A1A]/70 max-w-xs leading-relaxed mb-6 font-sans">
          Log daily metrics first, then tap analyze to generate a deep clinical assessment of your post-discharge healing pathway.
        </p>
        <button
          onClick={onTriggerAnalysis}
          disabled={!hasLogs}
          type="button"
          className={`px-5 py-3 border font-mono uppercase tracking-widest text-[11px] font-bold transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
            hasLogs
              ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-[4px_4px_0px_#1A1A1A] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5'
              : 'bg-white text-[#1A1A1A]/40 border-[#1A1A1A]/20 cursor-not-allowed'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          Run Trajectory Assessment
        </button>
      </div>
    );
  }

  // Calculate score circle progress
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (analysis.score / 100) * circumference;

  // Get score tint
  const getScoreColor = (score: number) => {
    if (score >= 90) return { stroke: 'stroke-[#1A1A1A]', text: 'text-[#1A1A1A]', bg: 'bg-[#F1EFEC]' };
    if (score >= 75) return { stroke: 'stroke-amber-700', text: 'text-amber-800', bg: 'bg-amber-50' };
    if (score >= 55) return { stroke: 'stroke-orange-700', text: 'text-orange-800', bg: 'bg-orange-50' };
    return { stroke: 'stroke-rose-700', text: 'text-rose-800', bg: 'bg-rose-50' };
  };

  const scoreInfo = getScoreColor(analysis.score);

  return (
    <div id="ai-analysis-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-6 space-y-6">
      {/* Banner Title */}
      <div className="flex items-center justify-between gap-4 border-b border-[#1A1A1A]/15 pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#1A1A1A]" />
          <h3 className="font-serif italic text-2xl text-[#1A1A1A]">Gemini Clinical Assessment</h3>
        </div>
        <div className="flex items-center gap-2">
          {isFallback && (
            <span className="text-[9px] font-mono font-bold bg-[#F1EFEC] text-[#1A1A1A] px-2.5 py-1 border border-[#1A1A1A] uppercase tracking-wider">
              Expert Rule Engine
            </span>
          )}
          <button
            onClick={onTriggerAnalysis}
            type="button"
            className="p-1.5 border border-[#1A1A1A] hover:bg-[#F1EFEC] transition-colors cursor-pointer"
            title="Recalculate Analysis"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#1A1A1A]" />
          </button>
        </div>
      </div>

      {/* Score and Classification Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        {/* Score Wheel */}
        <div className="flex flex-col items-center justify-center p-3.5 border border-[#1A1A1A] bg-[#F1EFEC] md:col-span-1">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-[#1A1A1A]/10"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Progress circle */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                className={`transition-all duration-500 ${scoreInfo.stroke}`}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-mono font-bold text-[#1A1A1A]">{analysis.score}</span>
              <span className="text-[9px] text-[#1A1A1A]/50 font-mono font-bold uppercase tracking-wider">Index</span>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#1A1A1A]/75 font-bold uppercase tracking-widest mt-2">Score</span>
        </div>

        {/* Status and Summary */}
        <div className="space-y-3 md:col-span-3">
          <div className={`flex items-start gap-3 p-4 border border-[#1A1A1A] shadow-[3px_3px_0px_rgba(26,26,26,0.12)] ${statusConfig?.banner}`}>
            <div className="shrink-0 mt-0.5">{statusConfig?.icon}</div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono font-bold text-[10px] uppercase tracking-wider">Status:</span>
                <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 uppercase border border-[#1A1A1A]/10 ${statusConfig?.badge}`}>
                  {analysis.statusText.toUpperCase()}
                </span>
              </div>
              <p className="text-xs leading-relaxed font-sans">{analysis.summary}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Red Flags Crimson Banner */}
      {analysis.detectedRedFlags.length > 0 && (
        <div className="border-2 border-rose-700 bg-rose-50/60 p-4 shadow-[4px_4px_0px_rgba(190,24,74,0.15)]">
          <div className="flex items-center gap-2 text-rose-800 font-mono font-bold text-xs mb-2.5 uppercase tracking-widest">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-700" />
            <span>Active Clinical Warnings ({analysis.detectedRedFlags.length})</span>
          </div>
          <ul className="space-y-1.5 font-sans">
            {analysis.detectedRedFlags.map((flag, idx) => (
              <li key={idx} className="text-xs text-rose-950 flex items-start gap-2 leading-relaxed">
                <span className="text-rose-700 select-none font-bold shrink-0 mt-0.5">●</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Clinical Physiological Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest block mb-3">
            Clinical Indicators & Trend Insights
          </span>
          <ul className="space-y-3 font-sans">
            {analysis.clinicalInsights.map((insight, idx) => (
              <li key={idx} className="flex gap-2.5 items-start">
                <CheckCircle className="w-4 h-4 text-[#1A1A1A]/60 shrink-0 mt-0.5" />
                <span className="text-xs text-[#1A1A1A] leading-relaxed font-medium">{insight}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div>
          <span className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest block mb-3">
            Recommended Action Plan (Next 24-48 hrs)
          </span>
          <ul className="space-y-3 font-sans">
            {analysis.recommendations.map((rec, idx) => (
              <li key={idx} className="flex gap-2.5 items-start">
                <div className="w-4 h-4 bg-[#1A1A1A] text-white flex items-center justify-center shrink-0 font-bold font-mono text-[9px] mt-0.5">
                  {idx + 1}
                </div>
                <span className="text-xs text-[#1A1A1A] leading-relaxed font-medium">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Doctor Call Script (Unique & Advanced Feature) */}
      <div className="bg-[#F1EFEC] border border-[#1A1A1A] p-4 shadow-[3px_3px_0px_rgba(26,26,26,0.1)]">
        <div className="flex items-center gap-2 mb-2 text-[#1A1A1A] font-mono font-bold text-xs uppercase tracking-widest">
          <PhoneCall className="w-4 h-4 shrink-0" />
          <span>Care Provider Calling Script</span>
        </div>
        <p className="text-xs text-[#1A1A1A]/70 mb-3.5 leading-relaxed font-sans">
          If calling your clinic nurse or physician's assistant, read this structured script. It contains precise clinical parameters that will help triage your call rapidly.
        </p>
        <div className="bg-white p-3.5 border border-[#1A1A1A] space-y-2">
          {analysis.doctorCallChecklist.map((phrase, idx) => (
            <p key={idx} className="text-xs text-[#1A1A1A] leading-relaxed pl-3 border-l-2 border-[#1A1A1A] font-serif italic">
              {phrase}
            </p>
          ))}
        </div>
      </div>

      {/* Informative Disclaimer */}
      <div className="text-[9px] font-mono text-[#1A1A1A]/50 leading-relaxed border-t border-[#1A1A1A]/10 pt-4 text-center uppercase tracking-wider">
        <strong>Medical Disclaimer:</strong> This artificial intelligence evaluation is a tracking support assistant and does not constitute official diagnosis, emergency medical direction, or official treatment decisions. If you are experiencing chest pains, sudden severe shortness of breath, heavy bleeding, or a temperature exceeding 101.5°F, please proceed directly to the nearest emergency department or dial emergency services (911) immediately.
      </div>
    </div>
  );
}
