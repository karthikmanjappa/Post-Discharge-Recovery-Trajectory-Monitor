/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog, WoundStatus } from '../types';
import { PlusCircle, Info, Flame, Shield, HelpCircle, Heart, Activity } from 'lucide-react';

interface DailyLogFormProps {
  onAddLog: (log: Omit<DailyLog, 'id'>) => void;
  nextDayNumber: number;
  dischargeDate: string;
}

export default function DailyLogForm({ onAddLog, nextDayNumber, dischargeDate }: DailyLogFormProps) {
  const [dayNumber, setDayNumber] = useState<number>(nextDayNumber);
  const [date, setDate] = useState<string>(() => {
    // Default to today or a date relative to discharge
    const d = new Date();
    return d.toISOString().split('T')[0];
  });

  // Health Vitals states
  const [temp, setTemp] = useState<string>('98.6');
  const [systolic, setSystolic] = useState<string>('120');
  const [diastolic, setDiastolic] = useState<string>('80');
  const [heartRate, setHeartRate] = useState<string>('72');

  // Symptoms states
  const [painLevel, setPainLevel] = useState<number>(4);
  const [mobilityMinutes, setMobilityMinutes] = useState<string>('20');
  const [woundStatus, setWoundStatus] = useState<WoundStatus>('intact');
  const [medicationTaken, setMedicationTaken] = useState<boolean>(true);
  const [journalNotes, setJournalNotes] = useState<string>('');

  // Sync day number when nextDayNumber prop changes
  React.useEffect(() => {
    setDayNumber(nextDayNumber);
    // calculate corresponding date based on discharge date + nextDayNumber
    try {
      const dDate = new Date(dischargeDate);
      if (!isNaN(dDate.getTime())) {
        dDate.setDate(dDate.getDate() + nextDayNumber - 1);
        setDate(dDate.toISOString().split('T')[0]);
      }
    } catch (e) {
      // ignore date calculation errors
    }
  }, [nextDayNumber, dischargeDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onAddLog({
      dayNumber: Number(dayNumber) || nextDayNumber,
      date,
      temp: parseFloat(temp) || 98.6,
      systolic: parseInt(systolic) || 120,
      diastolic: parseInt(diastolic) || 80,
      heartRate: parseInt(heartRate) || 72,
      painLevel,
      mobilityMinutes: parseInt(mobilityMinutes) || 0,
      woundStatus,
      medicationTaken,
      journalNotes: journalNotes.trim(),
    });

    // Reset notes after submit, increment day number automatically
    setJournalNotes('');
    setWoundStatus('intact');
  };

  // Get pain level emoji & style
  const getPainDescriptor = (level: number) => {
    if (level === 0) return { emoji: '😊', label: 'No Pain', color: 'text-emerald-500 bg-emerald-50 border-emerald-200' };
    if (level <= 3) return { emoji: '🙂', label: 'Mild Pain', color: 'text-green-500 bg-green-50 border-green-100' };
    if (level <= 5) return { emoji: '😐', label: 'Moderate', color: 'text-amber-500 bg-amber-50 border-amber-100' };
    if (level <= 7) return { emoji: '😟', label: 'Severe', color: 'text-orange-500 bg-orange-50 border-orange-100' };
    return { emoji: '😭', label: 'Extreme', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  };

  const painInfo = getPainDescriptor(painLevel);

  return (
    <div id="daily-log-form-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-6 h-full">
      <div className="flex items-center gap-2 mb-4 border-b border-[#1A1A1A]/10 pb-3">
        <PlusCircle className="w-4 h-4 text-[#1A1A1A]" />
        <h3 className="font-serif italic text-xl text-[#1A1A1A]">Record Daily Recovery Entry</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Day and Date */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Recovery Day</label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#1A1A1A]/70 font-mono">Day</span>
              <input
                type="number"
                required
                min={1}
                value={dayNumber}
                onChange={(e) => setDayNumber(parseInt(e.target.value) || 1)}
                className="w-20 text-xs text-center font-bold border border-[#1A1A1A] bg-white px-2 py-1.5 focus:outline-hidden font-mono text-[#1A1A1A]"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Calendar Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-xs border border-[#1A1A1A] bg-white px-3 py-1.5 focus:outline-hidden text-[#1A1A1A] font-mono"
            />
          </div>
        </div>

        {/* Vitals Grid */}
        <div className="bg-[#F1EFEC] p-4 border border-[#1A1A1A] shadow-[3px_3px_0px_rgba(26,26,26,0.1)]">
          <span className="text-[10px] font-mono text-[#1A1A1A] font-bold uppercase tracking-widest block mb-3">Vitals Log</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex flex-col gap-1.5 bg-white p-2 border border-[#1A1A1A]">
              <label className="text-[9px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider font-bold">Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                required
                value={temp}
                onChange={(e) => setTemp(e.target.value)}
                placeholder="98.6"
                className="text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5 bg-white p-2 border border-[#1A1A1A]">
              <label className="text-[9px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider font-bold">Heart Rate (bpm)</label>
              <input
                type="number"
                required
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                placeholder="72"
                className="text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5 bg-white p-2 border border-[#1A1A1A]">
              <label className="text-[9px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider font-bold">Systolic (mmHg)</label>
              <input
                type="number"
                required
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                placeholder="120"
                className="text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5 bg-white p-2 border border-[#1A1A1A]">
              <label className="text-[9px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider font-bold">Diastolic (mmHg)</label>
              <input
                type="number"
                required
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                placeholder="80"
                className="text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden w-full"
              />
            </div>
          </div>
        </div>

        {/* Symptoms and Mobility */}
        <div className="space-y-4">
          {/* Pain Level Slider */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Pain Intensity Scale</label>
              <div className="flex items-center gap-1.5 px-3 py-1 border border-[#1A1A1A] bg-white text-xs font-mono font-bold">
                <span>{painInfo.emoji}</span>
                <span>{painLevel}/10 - {painInfo.label.toUpperCase()}</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              value={painLevel}
              onChange={(e) => setPainLevel(parseInt(e.target.value))}
              className="w-full h-2 bg-[#F1EFEC] border border-[#1A1A1A] appearance-none cursor-pointer accent-[#1A1A1A]"
            />
            <div className="flex justify-between text-[9px] font-mono text-[#1A1A1A]/60 uppercase px-1 mt-1">
              <span>0 (None)</span>
              <span>5 (Moderate)</span>
              <span>10 (Worst)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Mobility */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Mobility / Walk (mins)</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  required
                  value={mobilityMinutes}
                  onChange={(e) => setMobilityMinutes(e.target.value)}
                  placeholder="20"
                  className="w-full text-xs border border-[#1A1A1A] bg-white pl-3 pr-12 py-1.5 focus:outline-hidden font-bold font-mono text-[#1A1A1A]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-[#1A1A1A]/50 font-bold font-mono">MINS</span>
              </div>
            </div>

            {/* Wound Site */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Incision Wound Status</label>
              <select
                value={woundStatus}
                onChange={(e) => setWoundStatus(e.target.value as WoundStatus)}
                className="text-xs border border-[#1A1A1A] px-3 py-1.5 focus:outline-hidden font-bold font-mono text-[#1A1A1A] bg-white cursor-pointer"
              >
                <option value="intact">Intact, dry incision</option>
                <option value="red">Erythema (Redness)</option>
                <option value="swollen">Edema (Swelling)</option>
                <option value="drainage">Active Purulent Drainage</option>
                <option value="not_applicable">Not Applicable (No Wound)</option>
              </select>
            </div>
          </div>

          {/* Medication Taken toggle */}
          <div className="p-3 border border-[#1A1A1A] bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-2.5">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase font-mono text-[#1A1A1A]">Medication Compliance</span>
                <span className="text-[10px] text-[#1A1A1A]/60 leading-normal font-sans">Did you complete all daily prescribed discharge medications?</span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMedicationTaken(true)}
                className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-wider border font-bold transition-all ${
                  medicationTaken
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-[2px_2px_0px_rgba(26,26,26,0.15)]'
                    : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/30 hover:border-[#1A1A1A]'
                }`}
              >
                Taken (Full Dose)
              </button>
              <button
                type="button"
                onClick={() => setMedicationTaken(false)}
                className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-wider border font-bold transition-all ${
                  !medicationTaken
                    ? 'bg-rose-700 text-white border-rose-700 shadow-[2px_2px_0px_rgba(190,24,74,0.15)]'
                    : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/30 hover:border-[#1A1A1A]'
                }`}
              >
                Missed / Omitted
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-widest">Observations / Symptoms</label>
            <textarea
              rows={2}
              value={journalNotes}
              onChange={(e) => setJournalNotes(e.target.value)}
              placeholder="Slept well, minor incision heat, walked with therapist today..."
              className="text-xs border border-[#1A1A1A] bg-white px-3 py-2 focus:outline-hidden leading-relaxed placeholder-[#1A1A1A]/40 font-serif italic text-[#1A1A1A]"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-[#1A1A1A] hover:bg-[#333333] text-white font-mono font-bold uppercase tracking-widest py-3 border border-[#1A1A1A] transition-all cursor-pointer shadow-[4px_4px_0px_#1A1A1A] hover:shadow-none translate-x-0 active:translate-x-0.5 active:translate-y-0.5"
        >
          Add Record & Analyze Trajectory
        </button>
      </form>
    </div>
  );
}
