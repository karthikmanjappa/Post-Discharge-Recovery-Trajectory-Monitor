/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VitalThresholds {
  tempMax: number;
  bpSystolicMax: number;
  bpSystolicMin: number;
  bpDiastolicMax: number;
  bpDiastolicMin: number;
  hrMax: number;
  hrMin: number;
}

export interface DischargeProfile {
  dischargeCondition: string;
  dischargeDate: string;
  expectedRecoveryDays: number;
  instructions: string;
  vitalThresholds: VitalThresholds;
}

export type WoundStatus = 'intact' | 'red' | 'swollen' | 'drainage' | 'not_applicable';

export interface DailyLog {
  id: string;
  dayNumber: number;
  date: string;
  temp: number;
  systolic: number;
  diastolic: number;
  heartRate: number;
  painLevel: number; // 0 - 10
  mobilityMinutes: number; // walking/activity in minutes
  woundStatus: WoundStatus;
  medicationTaken: boolean;
  journalNotes: string;
}

export type TrajectoryStatus = 'ON_TRACK' | 'SLIGHT_PLATEAU' | 'DEVIATION_WARNING' | 'CRITICAL_ACTION';

export interface TrajectoryAnalysis {
  score: number; // 0 - 100
  status: TrajectoryStatus;
  statusText: string;
  summary: string;
  clinicalInsights: string[];
  detectedRedFlags: string[];
  recommendations: string[];
  doctorCallChecklist: string[];
  lastAnalyzedLogId: string;
  analyzedAt: string;
}
