/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DischargeProfile, DailyLog } from '../types';

export interface RecoveryScenario {
  id: string;
  name: string;
  description: string;
  profile: DischargeProfile;
  logs: DailyLog[];
}

export const RECOVERY_SCENARIOS: RecoveryScenario[] = [
  {
    id: 'knee-replacement-normal',
    name: 'Total Knee Arthroplasty (Normal Progress)',
    description: 'A 68-year-old post-op patient following successful total knee replacement. Recovery is on track with steady mobility gains and resolving pain.',
    profile: {
      dischargeCondition: 'Total Knee Arthroplasty (Knee Replacement)',
      dischargeDate: '2026-06-25',
      expectedRecoveryDays: 30,
      instructions: 'Complete physical therapy exercises 2x daily. Walk inside the house with walker. Check temperature daily. Take blood thinners (Apixaban) as prescribed to prevent blood clots. Keep surgical dressing clean and dry. Report fever over 100.4°F, escalating pain not managed by medications, or active drainage.',
      vitalThresholds: {
        tempMax: 100.4,
        bpSystolicMax: 145,
        bpSystolicMin: 95,
        bpDiastolicMax: 90,
        bpDiastolicMin: 60,
        hrMax: 100,
        hrMin: 55
      }
    },
    logs: [
      {
        id: 'knee-n-d1',
        dayNumber: 1,
        date: '2026-06-26',
        temp: 98.6,
        systolic: 124,
        diastolic: 78,
        heartRate: 72,
        painLevel: 8,
        mobilityMinutes: 10,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Surgical site is sore and swollen but dressing is dry. Did my ankle pumps. Managed to walk to the bathroom and back.'
      },
      {
        id: 'knee-n-d2',
        dayNumber: 2,
        date: '2026-06-27',
        temp: 98.9,
        systolic: 122,
        diastolic: 80,
        heartRate: 75,
        painLevel: 7,
        mobilityMinutes: 15,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Knee is stiff in the morning. Physical therapist visited. Practiced bending the knee on the slide board. Reached 85 degrees.'
      },
      {
        id: 'knee-n-d3',
        dayNumber: 3,
        date: '2026-06-28',
        temp: 98.4,
        systolic: 120,
        diastolic: 76,
        heartRate: 70,
        painLevel: 6,
        mobilityMinutes: 20,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Slept a bit better. Dressing was removed by therapist; incision looks well approximated, staples are intact with no redness. Knee extension is improving.'
      },
      {
        id: 'knee-n-d4',
        dayNumber: 4,
        date: '2026-06-29',
        temp: 98.5,
        systolic: 125,
        diastolic: 81,
        heartRate: 74,
        painLevel: 5,
        mobilityMinutes: 25,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Bending knee is easier. Walking around the kitchen with a cane instead of walker now. Taking pain meds on time.'
      },
      {
        id: 'knee-n-d5',
        dayNumber: 5,
        date: '2026-06-30',
        temp: 98.2,
        systolic: 118,
        diastolic: 74,
        heartRate: 68,
        painLevel: 4,
        mobilityMinutes: 30,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Progressing nicely. Can stand for longer. Did PT exercises twice. Swelling is slowly reducing with regular ice packs.'
      }
    ]
  },
  {
    id: 'knee-replacement-complication',
    name: 'Total Knee Arthroplasty (Infection Warning)',
    description: 'A 68-year-old post-op patient whose recovery starts normally, but develops escalating pain, a spiking temperature, and redness/swelling around the surgical incision on Day 4 and Day 5.',
    profile: {
      dischargeCondition: 'Total Knee Arthroplasty (Knee Replacement)',
      dischargeDate: '2026-06-25',
      expectedRecoveryDays: 30,
      instructions: 'Complete physical therapy exercises 2x daily. Walk inside the house with walker. Check temperature daily. Take blood thinners (Apixaban) as prescribed. Keep surgical dressing clean and dry. Report fever over 100.4°F, escalating pain, or active discharge/redness.',
      vitalThresholds: {
        tempMax: 100.4,
        bpSystolicMax: 145,
        bpSystolicMin: 95,
        bpDiastolicMax: 90,
        bpDiastolicMin: 60,
        hrMax: 100,
        hrMin: 55
      }
    },
    logs: [
      {
        id: 'knee-c-d1',
        dayNumber: 1,
        date: '2026-06-26',
        temp: 98.6,
        systolic: 124,
        diastolic: 78,
        heartRate: 72,
        painLevel: 8,
        mobilityMinutes: 10,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Surgical site is sore and swollen but dressing is dry. Managed to walk to the bathroom and back.'
      },
      {
        id: 'knee-c-d2',
        dayNumber: 2,
        date: '2026-06-27',
        temp: 98.9,
        systolic: 122,
        diastolic: 80,
        heartRate: 75,
        painLevel: 7,
        mobilityMinutes: 15,
        woundStatus: 'intact',
        medicationTaken: true,
        journalNotes: 'Practiced knee slide board with physical therapist.'
      },
      {
        id: 'knee-c-d3',
        dayNumber: 3,
        date: '2026-06-28',
        temp: 99.1,
        systolic: 128,
        diastolic: 82,
        heartRate: 78,
        painLevel: 6,
        mobilityMinutes: 15,
        woundStatus: 'swollen',
        medicationTaken: true,
        journalNotes: 'Knee feels quite warm and throbbing tonight. I skipped the afternoon PT exercises because it was too painful.'
      },
      {
        id: 'knee-c-d4',
        dayNumber: 4,
        date: '2026-06-29',
        temp: 100.2,
        systolic: 132,
        diastolic: 84,
        heartRate: 85,
        painLevel: 8,
        mobilityMinutes: 8,
        woundStatus: 'red',
        medicationTaken: true,
        journalNotes: 'Incision looks very red along the staple line. It is hot to the touch and swollen. Hard to put weight on it. Fever rising.'
      },
      {
        id: 'knee-c-d5',
        dayNumber: 5,
        date: '2026-06-30',
        temp: 101.1,
        systolic: 136,
        diastolic: 86,
        heartRate: 94,
        painLevel: 9,
        mobilityMinutes: 5,
        woundStatus: 'drainage',
        medicationTaken: true,
        journalNotes: 'Fever has broken past 101. Yellowish drainage is leaking from the lower corner of the incision. Severe throbbing pain, meds are barely helping. Walking is almost impossible.'
      }
    ]
  },
  {
    id: 'pneumonia-recovery-slow',
    name: 'Pneumonia Post-Discharge (Slight Deviation / Plateau)',
    description: 'A 55-year-old patient recovering from severe bacterial pneumonia. They show a general lack of progress with high heart rate, persistent fatigue, and missed doses of antibiotics.',
    profile: {
      dischargeCondition: 'Severe Bacterial Pneumonia',
      dischargeDate: '2026-06-25',
      expectedRecoveryDays: 14,
      instructions: 'Complete the entire course of oral antibiotics (Levaquin) daily. Do spirometer breathing exercises 4x daily. Limit physical exertion but try to sit up in a chair and walk around the room. Drink plenty of fluids. Report recurrence of high fever, shortness of breath, confusion, or inability to tolerate liquids.',
      vitalThresholds: {
        tempMax: 100.4,
        bpSystolicMax: 140,
        bpSystolicMin: 90,
        bpDiastolicMax: 90,
        bpDiastolicMin: 60,
        hrMax: 95,
        hrMin: 50
      }
    },
    logs: [
      {
        id: 'pneu-s-d1',
        dayNumber: 1,
        date: '2026-06-26',
        temp: 99.2,
        systolic: 110,
        diastolic: 70,
        heartRate: 88,
        painLevel: 4, // Chest pain when coughing
        mobilityMinutes: 15,
        woundStatus: 'not_applicable',
        medicationTaken: true,
        journalNotes: 'Still coughing quite a bit. Using the spirometer but can only reach 1000ml. Feeling very tired.'
      },
      {
        id: 'pneu-s-d2',
        dayNumber: 2,
        date: '2026-06-27',
        temp: 98.9,
        systolic: 108,
        diastolic: 68,
        heartRate: 92,
        painLevel: 4,
        mobilityMinutes: 10,
        woundStatus: 'not_applicable',
        medicationTaken: true,
        journalNotes: 'Extreme fatigue today, spent almost the whole day in bed. Antibiotics make me a bit nauseated.'
      },
      {
        id: 'pneu-s-d3',
        dayNumber: 3,
        date: '2026-06-28',
        temp: 99.5,
        systolic: 112,
        diastolic: 72,
        heartRate: 96,
        painLevel: 5,
        mobilityMinutes: 5,
        woundStatus: 'not_applicable',
        medicationTaken: false,
        journalNotes: 'Fell asleep early and missed my evening antibiotic dose. Cough is wet and rattling. Chest feels tight. Slept sitting up on three pillows.'
      },
      {
        id: 'pneu-s-d4',
        dayNumber: 4,
        date: '2026-06-29',
        temp: 99.8,
        systolic: 114,
        diastolic: 74,
        heartRate: 98,
        painLevel: 5,
        mobilityMinutes: 8,
        woundStatus: 'not_applicable',
        medicationTaken: true,
        journalNotes: 'Took the antibiotic today, but still feeling congested and short of breath when standing up. Heart is beating fast even while resting. Need to use spirometer more.'
      }
    ]
  }
];
