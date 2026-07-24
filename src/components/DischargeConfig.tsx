/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DischargeProfile } from '../types';
import { RECOVERY_SCENARIOS, RecoveryScenario } from '../data/mockData';
import { Activity, Calendar, ShieldAlert, FileText, Check, Award, Flame, RefreshCw } from 'lucide-react';

interface DischargeConfigProps {
  profile: DischargeProfile;
  onChangeProfile: (newProfile: DischargeProfile) => void;
  onLoadScenario: (scenario: RecoveryScenario) => void;
}

export default function DischargeConfig({ profile, onChangeProfile, onLoadScenario }: DischargeConfigProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<DischargeProfile>({ ...profile });

  // Update form data if the prop changes (e.g. via scenario load)
  React.useEffect(() => {
    setFormData({ ...profile });
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeProfile(formData);
    setIsEditing(false);
  };

  const handleScenarioClick = (scenario: RecoveryScenario) => {
    onLoadScenario(scenario);
    setIsEditing(false);
  };

  return (
    <div id="discharge-config-panel" className="bg-white border border-[#1A1A1A] shadow-[6px_6px_0px_#1A1A1A] p-6">
      {/* Preset Scenarios Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-[#1A1A1A]" />
          <h3 className="font-bold text-[#1A1A1A] text-xs uppercase tracking-[0.15em] font-mono">Select Preset Simulation Cases</h3>
        </div>
        <p className="text-xs text-[#1A1A1A]/80 mb-4 leading-relaxed font-sans">
          Select a case profile below to instantly populate the monitor with realistic post-discharge clinical scenarios. Test how vital breaches, inflammation, or medication omission deviate the healing trajectory.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {RECOVERY_SCENARIOS.map((sc) => {
            const isCurrent = profile.dischargeCondition === sc.profile.dischargeCondition;
            return (
              <button
                key={sc.id}
                onClick={() => handleScenarioClick(sc)}
                type="button"
                className={`flex flex-col text-left p-3.5 border transition-all cursor-pointer ${
                  isCurrent
                    ? 'border-2 border-[#1A1A1A] bg-[#F1EFEC] shadow-[3px_3px_0px_#1A1A1A]'
                    : 'border border-[#1A1A1A]/35 hover:border-[#1A1A1A] bg-white hover:bg-[#F1EFEC]/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1.5 w-full">
                  <span className="font-bold text-xs text-[#1A1A1A] line-clamp-1">{sc.name}</span>
                  {isCurrent && (
                    <span className="bg-[#1A1A1A] text-[9px] text-white px-2 py-0.5 font-mono uppercase tracking-widest shrink-0">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#1A1A1A]/70 line-clamp-2 leading-relaxed">
                  {sc.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-[#1A1A1A]/20 my-6" />

      {/* Main Discharge Profile View/Edit */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#1A1A1A]" />
          <h3 className="font-serif italic text-2xl text-[#1A1A1A]">Discharge Clinical Baseline</h3>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          type="button"
          className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#1A1A1A] border-2 border-[#1A1A1A] px-3.5 py-1.5 bg-white hover:bg-[#F1EFEC] transition-all cursor-pointer shadow-[3px_3px_0px_#1A1A1A] hover:shadow-none translate-x-0 active:translate-x-0.5 active:translate-y-0.5"
        >
          {isEditing ? 'Cancel Edit' : 'Modify Baseline'}
        </button>
      </div>

      {!isEditing ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Activity className="w-4 h-4 text-[#1A1A1A] shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] font-mono text-[#1A1A1A] opacity-50 font-bold block uppercase tracking-wider">Condition / Procedure</span>
                <span className="text-sm font-bold text-[#1A1A1A] font-serif italic">{profile.dischargeCondition}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-[#1A1A1A] shrink-0 mt-0.5" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-mono text-[#1A1A1A] opacity-50 font-bold block uppercase tracking-wider">Discharge Date</span>
                  <span className="text-xs font-bold text-[#1A1A1A] font-mono">{profile.dischargeDate}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-[#1A1A1A] opacity-50 font-bold block uppercase tracking-wider">Target Recovery</span>
                  <span className="text-xs font-bold text-[#1A1A1A] font-mono">{profile.expectedRecoveryDays} Days</span>
                </div>
              </div>
            </div>

            <div className="bg-[#F1EFEC] p-4 border border-[#1A1A1A] shadow-[2px_2px_0px_rgba(26,26,26,0.1)]">
              <span className="text-[9px] font-mono text-[#1A1A1A] opacity-50 font-bold block uppercase tracking-wider mb-1">Discharge Care Instructions</span>
              <p className="text-xs text-[#1A1A1A]/90 leading-relaxed font-serif italic whitespace-pre-line">{profile.instructions}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <ShieldAlert className="w-4 h-4 text-[#1A1A1A]" />
              <span className="text-[10px] font-mono text-[#1A1A1A]/85 font-bold uppercase tracking-wider">Monitoring Guardrails</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white border border-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A] font-mono">
                <span className="text-[9px] text-[#1A1A1A]/60 font-bold uppercase tracking-wider block mb-0.5">Temp Alert</span>
                <span className="text-xs font-bold text-[#1A1A1A]">&gt; {profile.vitalThresholds.tempMax}°F</span>
              </div>
              <div className="p-3 bg-white border border-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A] font-mono">
                <span className="text-[9px] text-[#1A1A1A]/60 font-bold uppercase tracking-wider block mb-0.5">Heart Rate</span>
                <span className="text-xs font-bold text-[#1A1A1A]">
                  {profile.vitalThresholds.hrMin} - {profile.vitalThresholds.hrMax} bpm
                </span>
              </div>
              <div className="p-3 bg-white border border-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A] font-mono col-span-2">
                <span className="text-[9px] text-[#1A1A1A]/60 font-bold uppercase tracking-wider block mb-0.5">Blood Pressure Limits</span>
                <div className="flex flex-wrap items-baseline gap-x-3 text-xs font-bold text-[#1A1A1A]">
                  <span>SYS: {profile.vitalThresholds.bpSystolicMin}-{profile.vitalThresholds.bpSystolicMax}</span>
                  <span className="text-[#1A1A1A]/40">/</span>
                  <span>DIA: {profile.vitalThresholds.bpDiastolicMin}-{profile.vitalThresholds.bpDiastolicMax}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-wider">Condition / Diagnosis</label>
              <input
                type="text"
                required
                value={formData.dischargeCondition}
                onChange={(e) => setFormData({ ...formData, dischargeCondition: e.target.value })}
                className="text-xs rounded-none border border-[#1A1A1A] bg-white px-3 py-2 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-wider">Discharge Date</label>
              <input
                type="date"
                required
                value={formData.dischargeDate}
                onChange={(e) => setFormData({ ...formData, dischargeDate: e.target.value })}
                className="text-xs rounded-none border border-[#1A1A1A] bg-white px-3 py-2 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-wider">Expected Days to Recover</label>
              <input
                type="number"
                required
                min={1}
                max={365}
                value={formData.expectedRecoveryDays}
                onChange={(e) => setFormData({ ...formData, expectedRecoveryDays: parseInt(e.target.value) || 30 })}
                className="text-xs rounded-none border border-[#1A1A1A] bg-white px-3 py-2 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-[#1A1A1A]/60 font-bold uppercase tracking-wider">Discharge Care Instructions</label>
            <textarea
              rows={3}
              required
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="text-xs rounded-none border border-[#1A1A1A] bg-white px-3 py-2 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-serif leading-relaxed italic"
            />
          </div>

          <div className="border-t border-[#1A1A1A]/20 pt-4">
            <span className="text-[10px] font-mono text-[#1A1A1A]/70 font-bold uppercase tracking-wider block mb-3">Custom Threshold Safety Ranges</span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Max Temp Alert (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.vitalThresholds.tempMax}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, tempMax: parseFloat(e.target.value) || 100.4 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Max Heart Rate (bpm)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.hrMax}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, hrMax: parseInt(e.target.value) || 100 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Min Heart Rate (bpm)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.hrMin}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, hrMin: parseInt(e.target.value) || 50 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Max Systolic (mmHg)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.bpSystolicMax}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, bpSystolicMax: parseInt(e.target.value) || 140 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Min Systolic (mmHg)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.bpSystolicMin}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, bpSystolicMin: parseInt(e.target.value) || 90 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Max Diastolic (mmHg)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.bpDiastolicMax}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, bpDiastolicMax: parseInt(e.target.value) || 90 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#1A1A1A]/55 font-bold uppercase">Min Diastolic (mmHg)</label>
                <input
                  type="number"
                  required
                  value={formData.vitalThresholds.bpDiastolicMin}
                  onChange={(e) => setFormData({
                    ...formData,
                    vitalThresholds: { ...formData.vitalThresholds, bpDiastolicMin: parseInt(e.target.value) || 60 }
                  })}
                  className="text-xs rounded-none border border-[#1A1A1A] bg-white px-2 py-1.5 focus:bg-[#F1EFEC]/30 focus:outline-hidden text-[#1A1A1A] font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#1A1A1A]/20">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 border border-[#1A1A1A]/40 hover:bg-[#F1EFEC] text-[#1A1A1A] font-mono uppercase tracking-widest text-xs transition-all cursor-pointer font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#333333] text-white border border-[#1A1A1A] font-mono text-xs uppercase tracking-widest font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[3px_3px_0px_rgba(26,26,26,0.15)]"
            >
              <Check className="w-4 h-4" /> Save Configuration
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
