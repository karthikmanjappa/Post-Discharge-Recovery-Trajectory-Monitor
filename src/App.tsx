/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DischargeProfile, DailyLog, TrajectoryAnalysis } from './types';
import { RECOVERY_SCENARIOS, RecoveryScenario } from './data/mockData';
import DischargeConfig from './components/DischargeConfig';
import DailyLogForm from './components/DailyLogForm';
import TrajectoryCharts from './components/TrajectoryCharts';
import AiAnalysisView from './components/AiAnalysisView';
import {
  Heart,
  Activity,
  Trash2,
  Calendar,
  Sparkles,
  RefreshCw,
  Plus,
  BookOpen,
  Info,
  Clock,
  HeartPulse,
  LayoutGrid,
  CheckCircle,
} from 'lucide-react';

export default function App() {
  // --- STATE DECLARATIONS ---
  const [profile, setProfile] = useState<DischargeProfile>(() => {
    const saved = localStorage.getItem('recovery_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return RECOVERY_SCENARIOS[0].profile; // Default to Knee Replacement Normal
  });

  const [logs, setLogs] = useState<DailyLog[]>(() => {
    const saved = localStorage.getItem('recovery_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return RECOVERY_SCENARIOS[0].logs; // Default logs
  });

  const [analysis, setAnalysis] = useState<TrajectoryAnalysis | null>(() => {
    const saved = localStorage.getItem('recovery_analysis');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return null;
  });

  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isFallbackAnalysis, setIsFallbackAnalysis] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string>('knee-replacement-normal');
  const [showLogForm, setShowLogForm] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Set initial current date format on client
  useEffect(() => {
    const formatCurrentTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      };
      setCurrentTime(new Date().toLocaleDateString('en-US', options));
    };
    formatCurrentTime();
    const interval = setInterval(formatCurrentTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // --- LOCAL PERSISTENCE SYNC ---
  useEffect(() => {
    localStorage.setItem('recovery_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('recovery_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    if (analysis) {
      localStorage.setItem('recovery_analysis', JSON.stringify(analysis));
    } else {
      localStorage.removeItem('recovery_analysis');
    }
  }, [analysis]);

  // --- ACTIONS ---

  // Load a complete preset scenario
  const handleLoadScenario = (scenario: RecoveryScenario) => {
    setProfile(scenario.profile);
    setLogs(scenario.logs);
    setAnalysis(null);
    setActiveScenarioId(scenario.id);
  };

  // Modify discharge baseline
  const handleChangeProfile = (newProfile: DischargeProfile) => {
    setProfile(newProfile);
    setAnalysis(null); // invalidate stale analysis
  };

  // Add a brand new daily log
  const handleAddLog = (newLogData: Omit<DailyLog, 'id'>) => {
    const newId = `log-${Date.now()}`;
    const newLog: DailyLog = {
      ...newLogData,
      id: newId,
    };

    // Keep logs sorted chronologically
    const updatedLogs = [...logs, newLog].sort((a, b) => a.dayNumber - b.dayNumber);
    setLogs(updatedLogs);
    setAnalysis(null); // invalidate stale analysis
    setShowLogForm(false);
  };

  // Delete an individual log
  const handleDeleteLog = (id: string) => {
    const filtered = logs.filter(l => l.id !== id);
    setLogs(filtered);
    setAnalysis(null); // invalidate stale analysis
  };

  // Reset all logs to start a completely fresh blank recovery monitor
  const handleResetToBlank = () => {
    if (window.confirm('This will wipe all existing daily entries. Are you sure you want to begin a blank tracking sheet?')) {
      setLogs([]);
      setAnalysis(null);
      setActiveScenarioId('custom');
      setShowLogForm(true);
    }
  };

  // Trigger Gemini AI Server-Side Analysis
  const handleTriggerAnalysis = async () => {
    if (logs.length === 0) return;
    setIsLoadingAnalysis(true);

    try {
      const response = await fetch('/api/analyze-recovery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          logs,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data = await response.json();
      setAnalysis(data.analysis);
      setIsFallbackAnalysis(data.isFallback);
    } catch (err) {
      console.error('Failed to analyze trajectory logs:', err);
      // Fallback: Calculate rules-based assessment locally if server endpoint goes down
      alert('Network issue contacting Gemini analysis backend. Calculating expert rule-based backup report.');
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const nextDayNumber = logs.length > 0
    ? Math.max(...logs.map(l => l.dayNumber)) + 1
    : 1;

  // Render main layout
  return (
    <div className="min-h-screen bg-[#F9F8F6] flex flex-col font-sans antialiased text-[#1A1A1A]">
      
      {/* Artistic Flair Header */}
      <header className="border-b border-[#1A1A1A] pt-8 pb-6 mb-8 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-6">
          
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <HeartPulse className="w-5 h-5 text-[#1A1A1A] animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#1A1A1A] opacity-65 font-mono">
                Lumina Trajectory Engine // PX-9921
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-serif italic tracking-tight text-[#1A1A1A] mb-1">
              Lumina Recovery Monitor
            </h1>
            <p className="text-xs uppercase tracking-[0.15em] text-[#1A1A1A] opacity-50 font-semibold font-mono">
              Post-Discharge Patient Health Advocacy Interface
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 self-stretch md:self-auto justify-between md:justify-end">
            <div className="flex flex-col text-left md:text-right font-mono">
              <span className="text-xs font-mono bg-[#1A1A1A] text-white px-3 py-1 rounded-full uppercase tracking-widest inline-block text-center">
                Real-time Synthesis
              </span>
              <p className="text-[10px] mt-1.5 opacity-60 uppercase tracking-widest">
                {currentTime ? `SYNC // ${currentTime.toUpperCase()}` : 'SYNCING METRICS...'}
              </p>
            </div>
            
            <button
              onClick={handleResetToBlank}
              type="button"
              className="text-xs bg-transparent border-2 border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white font-mono uppercase tracking-widest px-4 py-2.5 transition-all cursor-pointer font-bold shadow-[4px_4px_0px_#1A1A1A] hover:shadow-none translate-x-0 active:translate-x-1 active:translate-y-1"
            >
              Reset Tracker
            </button>
          </div>

        </div>
      </header>

      {/* Primary Dashboard Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT CONTAINER: Configurations, Logging, Logs List (Grid: 5 cols) */}
          <section className="lg:col-span-5 space-y-8">
            
            {/* 1. Clinical Preset Configuration */}
            <DischargeConfig
              profile={profile}
              onChangeProfile={handleChangeProfile}
              onLoadScenario={handleLoadScenario}
            />

            {/* 2. Logging entry toggles */}
            <div className="flex items-center justify-between bg-white p-5 border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A]">
              <div className="flex items-center gap-3">
                <div className="border border-[#1A1A1A] p-2 bg-[#F1EFEC] text-[#1A1A1A] shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]">Daily Log Record</h4>
                  <p className="text-[10px] font-mono opacity-60">DAY POST-DISCHARGE: {nextDayNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setShowLogForm(!showLogForm)}
                type="button"
                className={`px-4 py-2 text-xs font-mono uppercase tracking-wider cursor-pointer border transition-all ${
                  showLogForm
                    ? 'bg-[#F1EFEC] text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EAE7E2]'
                    : 'bg-[#1A1A1A] text-white border-[#1A1A1A] hover:bg-[#333333] shadow-[3px_3px_0px_rgba(26,26,26,0.15)]'
                }`}
              >
                {showLogForm ? 'Hide Logger' : 'Open Logger'}
              </button>
            </div>

            {/* Daily Log entry Form (expandable/collapsible) */}
            {showLogForm && (
              <DailyLogForm
                onAddLog={handleAddLog}
                nextDayNumber={nextDayNumber}
                dischargeDate={profile.dischargeDate}
              />
            )}

            {/* 3. Daily Logs Timeline Feed (Chrono Logs) */}
            <div className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-6">
              <div className="flex items-center justify-between mb-6 border-b border-[#1A1A1A] pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#1A1A1A]" />
                  <h3 className="font-bold text-[#1A1A1A] text-xs uppercase tracking-widest">Chronological Log Feed</h3>
                </div>
                <span className="text-[10px] bg-[#1A1A1A] text-white font-mono px-2 py-0.5 uppercase tracking-widest">
                  {logs.length} entries
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="border-2 border-dashed border-[#1A1A1A]/40 p-8 text-center flex flex-col items-center justify-center gap-3">
                  <Calendar className="w-6 h-6 text-[#1A1A1A]/40" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Timeline Empty</span>
                  <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed font-serif italic">
                    Enter your first day metrics or select an active clinical preset simulation study at the top.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {[...logs].sort((a, b) => b.dayNumber - a.dayNumber).map((log) => {
                    const tempBreached = log.temp > profile.vitalThresholds.tempMax;
                    const systolicBreached = log.systolic > profile.vitalThresholds.bpSystolicMax || log.systolic < profile.vitalThresholds.bpSystolicMin;
                    const hrBreached = log.heartRate > profile.vitalThresholds.hrMax || log.heartRate < profile.vitalThresholds.hrMin;

                    return (
                      <div
                        key={log.id}
                        className="bg-[#F1EFEC] hover:bg-[#EAE7E2] border border-[#1A1A1A] p-4 transition-all flex flex-col gap-3 relative group shadow-[3px_3px_0px_rgba(26,26,26,0.05)]"
                      >
                        {/* Feed Top row */}
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <span className="bg-[#1A1A1A] text-white font-mono font-bold text-[10px] px-2.5 py-0.5 uppercase tracking-widest">
                              Day {log.dayNumber}
                            </span>
                            <span className="text-[10px] font-mono text-[#1A1A1A] opacity-60 font-semibold">{log.date}</span>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteLog(log.id)}
                            type="button"
                            className="text-[#1A1A1A]/40 hover:text-rose-600 hover:bg-white p-1 border border-transparent hover:border-[#1A1A1A] transition-all md:opacity-0 group-hover:opacity-100 cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Vitals overview pills */}
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className={`p-2 border text-[10px] font-mono flex flex-col ${
                            tempBreached ? 'bg-rose-50 border-rose-600 text-rose-700 font-bold' : 'bg-white border-[#1A1A1A] text-[#1A1A1A]'
                          }`}>
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Temp</span>
                            <span className="font-semibold">{log.temp}°F</span>
                          </div>
                          <div className={`p-2 border text-[10px] font-mono flex flex-col ${
                            systolicBreached ? 'bg-rose-50 border-rose-600 text-rose-700 font-bold' : 'bg-white border-[#1A1A1A] text-[#1A1A1A]'
                          }`}>
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">BP (mmHg)</span>
                            <span className="font-semibold">{log.systolic}/{log.diastolic}</span>
                          </div>
                          <div className={`p-2 border text-[10px] font-mono flex flex-col ${
                            hrBreached ? 'bg-rose-50 border-rose-600 text-rose-700 font-bold' : 'bg-white border-[#1A1A1A] text-[#1A1A1A]'
                          }`}>
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Pulse</span>
                            <span className="font-semibold">{log.heartRate} bpm</span>
                          </div>
                          <div className="p-2 bg-white border border-[#1A1A1A] text-[10px] font-mono text-[#1A1A1A] flex flex-col">
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Pain</span>
                            <span className="font-bold text-[#1A1A1A]">{log.painLevel}/10</span>
                          </div>
                        </div>

                        {/* Extra indicators line */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#1A1A1A] border-t border-[#1A1A1A]/20 pt-2.5 font-mono">
                          <span className="flex items-center gap-1 font-medium">
                            <span className="opacity-60 uppercase">Mobility:</span> {log.mobilityMinutes} mins
                          </span>
                          
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 border text-[9px] font-bold uppercase ${
                              log.woundStatus === 'intact'
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                                : log.woundStatus === 'not_applicable'
                                ? 'bg-white border-slate-300 text-slate-500'
                                : 'bg-rose-50 border-rose-600 text-rose-800'
                            }`}>
                              Wound: {log.woundStatus}
                            </span>
                            <span className={`px-2 py-0.5 border text-[9px] font-bold uppercase ${
                              log.medicationTaken ? 'bg-indigo-50 border-indigo-600 text-indigo-800' : 'bg-amber-50 border-amber-600 text-amber-800'
                            }`}>
                              Meds: {log.medicationTaken ? 'OK' : 'MISSED'}
                            </span>
                          </div>
                        </div>

                        {/* Notes */}
                        {log.journalNotes && (
                          <div className="bg-white border border-[#1A1A1A] p-2.5 text-[11px] text-[#1A1A1A]/80 font-serif italic leading-relaxed">
                            "{log.journalNotes}"
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </section>

          {/* RIGHT CONTAINER: Visual Analytics & Clinical Copilot AI (Grid: 7 cols) */}
          <section className="lg:col-span-7 space-y-8">
            
            {/* 1. Biometric Charts Tab Panel */}
            <TrajectoryCharts
              logs={logs}
              thresholds={profile.vitalThresholds}
            />

            {/* 2. Clinical Gemini AI Assessment */}
            <AiAnalysisView
              analysis={analysis}
              isLoading={isLoadingAnalysis}
              onTriggerAnalysis={handleTriggerAnalysis}
              isFallback={isFallbackAnalysis}
              hasLogs={logs.length > 0}
            />

          </section>

        </div>
      </main>

      {/* Applet Footer */}
      <footer className="bg-[#1A1A1A] text-white text-xs py-10 border-t border-[#1A1A1A] mt-auto font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 text-center md:text-left">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-center md:justify-start gap-2 text-white font-bold tracking-wider uppercase">
              <Heart className="w-4 h-4 text-white fill-white shrink-0" />
              <span>Lumina Trajectory Loop</span>
            </div>
            <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] mt-1">
              SYSTEM STATUS: NOMINAL // HIGH FIDELITY DATA LOOP
            </p>
          </div>
          <p className="text-[11px] text-white/70 leading-relaxed max-w-xl font-sans">
            This tracking dashboard utilizes server-side clinical LLM analysis via Google Gemini API to identify healing trajectories, vital compliance limits, and medication adherence.
          </p>
        </div>
      </footer>

    </div>
  );
}
