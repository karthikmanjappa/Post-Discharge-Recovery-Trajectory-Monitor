/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// ======================================================
// ENVIRONMENT CONFIGURATION
// ======================================================

dotenv.config({ override: true });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(express.json());

// ======================================================
// GEMINI INITIALIZATION
// ======================================================

let ai: GoogleGenAI | null = null;

const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'recovery-trajectory-monitor',
      },
    },
  });

  console.log('Gemini AI initialized successfully.');
} else {
  console.warn(
    'Warning: GEMINI_API_KEY environment variable is not defined.'
  );

  console.warn(
    'Trajectory analysis will use the local rule-based engine.'
  );
}

// ======================================================
// UTILITY: SLEEP
// ======================================================

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ======================================================
// GEMINI RETRY HELPER
// ======================================================

async function generateWithRetry(
  aiClient: GoogleGenAI,
  request: any,
  maxRetries = 4
): Promise<any> {
  let lastError: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `Gemini API request attempt ${attempt + 1}/${maxRetries + 1}`
      );

      const response = await aiClient.models.generateContent(request);

      console.log('Gemini API request completed successfully.');
      return response;
    } catch (error: any) {
      lastError = error;

      const status =
        error?.status ??
        error?.code ??
        error?.error?.code ??
        error?.response?.status;

      const numericStatus = Number(status);
      const errorMessage = String(error?.message ?? '').toLowerCase();
      const errorCause = String(error?.cause?.message ?? '').toLowerCase();

      console.error(`Gemini API attempt ${attempt + 1} failed.`);
      console.error('Status:', status);
      console.error('Error:', error?.message ?? 'Unknown error');

      if (error?.cause) {
        console.error('Cause:', error.cause);
      }

      const retryableStatuses = [408, 429, 500, 502, 503, 504];
      const isHttpRetryable = retryableStatuses.includes(numericStatus);

      const isNetworkError =
        errorMessage.includes('fetch failed') ||
        errorMessage.includes('network') ||
        errorMessage.includes('socket') ||
        errorMessage.includes('timeout') ||
        errorMessage.includes('timed out') ||
        errorMessage.includes('econnreset') ||
        errorMessage.includes('econnrefused') ||
        errorMessage.includes('enotfound') ||
        errorMessage.includes('etimedout') ||
        errorCause.includes('socket') ||
        errorCause.includes('timeout') ||
        errorCause.includes('econnreset') ||
        errorCause.includes('econnrefused') ||
        errorCause.includes('enotfound') ||
        errorCause.includes('etimedout');

      const isRetryable = isHttpRetryable || isNetworkError;

      if (!isRetryable) {
        console.error('Gemini returned a non-retryable error.');
        throw error;
      }

      if (attempt === maxRetries) {
        console.error(
          `Gemini API failed after ${maxRetries + 1} attempts.`
        );
        break;
      }

      const baseDelay = 1000 * Math.pow(2, attempt);
      const jitter = Math.floor(Math.random() * 1000);
      const delay = Math.min(baseDelay + jitter, 15000);

      console.warn(
        `Temporary Gemini/network error. Retrying in ${delay}ms...`
      );

      await sleep(delay);
    }
  }

  throw lastError;
}

// ======================================================
// HEALTH CHECK API
// ======================================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiInitialized: Boolean(ai),
    time: new Date().toISOString(),
  });
});

// ======================================================
// AI RECOVERY TRAJECTORY ANALYSIS API
// ======================================================

app.post(
  '/api/analyze-recovery',
  async (req, res) => {
    const { profile, logs } = req.body;

    // ==================================================
    // PAYLOAD VALIDATION
    // ==================================================

    if (
      !profile ||
      !logs ||
      !Array.isArray(logs) ||
      logs.length === 0
    ) {
      return res.status(400).json({
        error:
          'Invalid payload. "profile" and non-empty "logs" array are required.',
      });
    }

    // ==================================================
    // SORT RECOVERY LOGS
    // ==================================================

    const sortedLogs = [...logs].sort(
      (a, b) =>
        Number(a.dayNumber) -
        Number(b.dayNumber)
    );

    const latestLog =
      sortedLogs[sortedLogs.length - 1];

    // ==================================================
    // GEMINI NOT AVAILABLE
    // ==================================================

    if (!ai) {
      const analysis =
        generateRuleBasedAnalysis(
          profile,
          sortedLogs
        );

      return res.json({
        analysis,
        isFallback: true,
        geminiStatus: 'NOT_INITIALIZED',
        message:
          'Gemini AI is not initialized. Analysis generated using the server-side clinical rule engine.',
      });
    }

    try {
      // =================================================
      // GEMINI AI ANALYSIS
      // =================================================

      const response =
        await generateWithRetry(ai, {
          model: 'gemini-3.5-flash',

          contents: `
You are an expert post-discharge clinical recovery trajectory AI system.

Your task is to analyze a patient's recovery trajectory logs after hospital discharge.

Compare the patient's daily health logs against:

1. Clinical discharge instructions
2. Safe vital thresholds
3. Previous recovery logs
4. Medication adherence
5. Pain progression
6. Mobility progression
7. Wound or incision healing

Patient Discharge Profile:

Discharge Condition:
${profile.dischargeCondition}

Discharge Date:
${profile.dischargeDate}

Expected Recovery Duration:
${profile.expectedRecoveryDays} days

Care Instructions:
${profile.instructions}

Normal / Safe Vital Thresholds:

Maximum Temperature:
${profile.vitalThresholds.tempMax}°F

Blood Pressure Systolic:
${profile.vitalThresholds.bpSystolicMin}
to
${profile.vitalThresholds.bpSystolicMax} mmHg

Blood Pressure Diastolic:
${profile.vitalThresholds.bpDiastolicMin}
to
${profile.vitalThresholds.bpDiastolicMax} mmHg

Heart Rate:
${profile.vitalThresholds.hrMin}
to
${profile.vitalThresholds.hrMax} bpm


Patient Daily Health Logs:

${JSON.stringify(sortedLogs, null, 2)}


Perform a detailed multi-dimensional clinical trajectory analysis.


1. VITAL TREND ANALYSIS

Determine whether:

- Temperature is stable or increasing
- Heart rate is within safe limits
- Blood pressure is within thresholds
- Vital abnormalities are improving or worsening


2. PAIN AND MOBILITY CORRELATION

Normal recovery should show:

Pain decreasing

AND

Mobility increasing

A concerning recovery pattern is:

Pain increasing

AND

Mobility decreasing


3. MEDICATION COMPLIANCE

Determine whether:

- Medication doses were missed
- Medication adherence improved
- Medication non-adherence may affect recovery


4. WOUND OR INCISION STATUS

Analyze signs of:

- Redness
- Swelling
- Drainage
- Infection
- Healing improvement


5. TRAJECTORY STATUS CLASSIFICATION

Classify the recovery using exactly one status:

ON_TRACK

Smooth recovery.
Vitals are stable.
Pain is decreasing.
Mobility is improving.


SLIGHT_PLATEAU

Recovery progress has slowed.
Minor vital deviations may exist.
Medication doses may have been missed.


DEVIATION_WARNING

Pain is increasing.
Mobility is decreasing.
Vitals are worsening.
Localized inflammation may exist.


CRITICAL_ACTION

Severe fever.
Wound drainage.
Possible infection.
Respiratory distress.
Severe cardiovascular abnormalities.


6. TRAJECTORY SCORE

Calculate a score from 0 to 100.

90-100

Excellent recovery trajectory.


75-89

Recovery progressing but minor adjustments required.


55-74

Significant recovery slowdown or possible complication.


Below 55

High clinical risk requiring urgent medical evaluation.


Provide the result strictly using the requested JSON schema.

Clinical insights must describe physiological trends.

Recommendations must focus on actions for the next 24 to 48 hours.

Avoid conversational meta-commentary.

Do not diagnose diseases.

Do not replace professional medical evaluation.

Use medically precise and easy-to-understand language.
`,

          config: {
            responseMimeType:
              'application/json',

            responseSchema: {
              type: Type.OBJECT,

              required: [
                'score',
                'status',
                'statusText',
                'summary',
                'clinicalInsights',
                'detectedRedFlags',
                'recommendations',
                'doctorCallChecklist',
              ],

              properties: {
                score: {
                  type: Type.INTEGER,
                  description:
                    'Overall recovery trajectory score from 0 to 100.',
                },

                status: {
                  type: Type.STRING,
                  description:
                    'Must be ON_TRACK, SLIGHT_PLATEAU, DEVIATION_WARNING, or CRITICAL_ACTION.',
                },

                statusText: {
                  type: Type.STRING,
                  description:
                    'Human-readable recovery trajectory status.',
                },

                summary: {
                  type: Type.STRING,
                  description:
                    'A concise 2-3 sentence recovery trajectory overview.',
                },

                clinicalInsights: {
                  type: Type.ARRAY,

                  items: {
                    type: Type.STRING,
                  },

                  description:
                    'Physiological and recovery trend insights.',
                },

                detectedRedFlags: {
                  type: Type.ARRAY,

                  items: {
                    type: Type.STRING,
                  },

                  description:
                    'Detected physiological or recovery warning signs.',
                },

                recommendations: {
                  type: Type.ARRAY,

                  items: {
                    type: Type.STRING,
                  },

                  description:
                    'Recommended actions for the next 24-48 hours.',
                },

                doctorCallChecklist: {
                  type: Type.ARRAY,

                  items: {
                    type: Type.STRING,
                  },

                  description:
                    'Important details the patient should communicate to their healthcare provider.',
                },
              },
            },
          },
        });

      // =================================================
      // GEMINI RESPONSE PARSING
      // =================================================

      const jsonText =
        response.text?.trim();

      if (!jsonText) {
        throw new Error(
          'Gemini returned an empty response.'
        );
      }

      let result: any;

      try {
        result = JSON.parse(jsonText);
      } catch (parseError) {
        console.error(
          'Gemini JSON parsing failed.'
        );

        console.error(
          'Gemini raw response:',
          jsonText
        );

        throw new Error(
          'Gemini returned invalid JSON.'
        );
      }

      // =================================================
      // SERVER METADATA
      // =================================================

      const finalAnalysis = {
        ...result,

        lastAnalyzedLogId:
          latestLog.id,

        analyzedAt:
          new Date().toISOString(),
      };

      return res.json({
        analysis: finalAnalysis,
        isFallback: false,
        geminiStatus: 'SUCCESS',
        message:
          'Recovery trajectory analyzed using Gemini AI.',
      });
    } catch (err: any) {
      // =================================================
      // GEMINI FAILURE FALLBACK
      // =================================================

      const status =
        err?.status ??
        err?.code ??
        err?.error?.code ??
        err?.response?.status ??
        (
          String(err?.message ?? '')
            .toLowerCase()
            .includes('fetch failed')
            ? 'NETWORK_ERROR'
            : 500
        );

      console.error(
        `Gemini API failed with status ${status}. Falling back to rule engine.`
      );

      console.error(
        err?.message ??
        'Unknown Gemini API error'
      );

      const analysis =
        generateRuleBasedAnalysis(
          profile,
          sortedLogs
        );

      return res.json({
        analysis,
        isFallback: true,
        geminiStatus: status,
        error:
          err?.message ??
          'Unknown Gemini API error',

        message:
          status === 'NETWORK_ERROR'
            ? 'Temporary network connection to Gemini failed. Analysis generated using the server-side clinical rule engine.'
            : Number(status) === 503
              ? 'Gemini is temporarily experiencing high demand. Analysis generated using the server-side clinical rule engine.'
              : 'Gemini API call failed. Analysis generated using the server-side clinical rule engine.',
      });
    }
  }
);

// ======================================================
// SERVER-SIDE CLINICAL RULE ENGINE
// ======================================================

function generateRuleBasedAnalysis(
  profile: any,
  logs: any[]
): any {
  const latestLog =
    logs[logs.length - 1];

  const thresholds =
    profile.vitalThresholds;

  const detectedRedFlags: string[] = [];

  const clinicalInsights: string[] = [];

  const recommendations: string[] = [];

  const doctorCallChecklist: string[] = [];

  let score = 95;

  let status:
    | 'ON_TRACK'
    | 'SLIGHT_PLATEAU'
    | 'DEVIATION_WARNING'
    | 'CRITICAL_ACTION' =
    'ON_TRACK';

  let statusText =
    'Optimal Trajectory';

  // ====================================================
  // TEMPERATURE ANALYSIS
  // ====================================================

  if (
    latestLog.temp >
    thresholds.tempMax
  ) {
    detectedRedFlags.push(
      `Fever breach: Current temperature is ${latestLog.temp}°F. Safe threshold is below ${thresholds.tempMax}°F.`
    );

    score -= 15;
  } else if (
    latestLog.temp > 99.5
  ) {
    clinicalInsights.push(
      `Elevated body temperature detected at ${latestLog.temp}°F.`
    );
  }

  // ====================================================
  // HEART RATE ANALYSIS
  // ====================================================

  if (
    latestLog.heartRate >
    thresholds.hrMax
  ) {
    detectedRedFlags.push(
      `Tachycardia breach: Resting heart rate of ${latestLog.heartRate} bpm exceeds the maximum target of ${thresholds.hrMax} bpm.`
    );

    score -= 10;
  } else if (
    latestLog.heartRate <
    thresholds.hrMin
  ) {
    detectedRedFlags.push(
      `Bradycardia breach: Resting heart rate of ${latestLog.heartRate} bpm is below the minimum target of ${thresholds.hrMin} bpm.`
    );

    score -= 10;
  }

  // ====================================================
  // BLOOD PRESSURE ANALYSIS
  // ====================================================

  if (
    latestLog.systolic >
    thresholds.bpSystolicMax
  ) {
    detectedRedFlags.push(
      `Systolic hypertension breach: Current systolic pressure is ${latestLog.systolic} mmHg.`
    );

    score -= 10;
  } else if (
    latestLog.systolic <
    thresholds.bpSystolicMin
  ) {
    detectedRedFlags.push(
      `Systolic hypotension breach: Current systolic pressure is ${latestLog.systolic} mmHg.`
    );

    score -= 10;
  }

  if (
    latestLog.diastolic >
    thresholds.bpDiastolicMax
  ) {
    detectedRedFlags.push(
      `Diastolic hypertension breach: Current diastolic pressure is ${latestLog.diastolic} mmHg.`
    );

    score -= 10;
  } else if (
    latestLog.diastolic <
    thresholds.bpDiastolicMin
  ) {
    detectedRedFlags.push(
      `Diastolic hypotension breach: Current diastolic pressure is ${latestLog.diastolic} mmHg.`
    );

    score -= 10;
  }

  // ====================================================
  // MEDICATION COMPLIANCE
  // ====================================================

  const skippedMedLogs =
    logs.filter(
      (log) =>
        !log.medicationTaken
    );

  if (
    !latestLog.medicationTaken
  ) {
    detectedRedFlags.push(
      'Medication non-adherence: Prescribed medication was not taken today.'
    );

    score -= 12;
  } else if (
    skippedMedLogs.length > 0
  ) {
    clinicalInsights.push(
      `Medication was taken today. However, medication was missed on ${skippedMedLogs.length} previous recovery day(s).`
    );
  }

  // ====================================================
  // WOUND ANALYSIS
  // ====================================================

  if (
    latestLog.woundStatus === 'red'
  ) {
    detectedRedFlags.push(
      'Wound erythema: Localized redness has been recorded around the incision.'
    );

    score -= 15;
  } else if (
    latestLog.woundStatus ===
    'swollen'
  ) {
    detectedRedFlags.push(
      'Wound edema: Abnormal localized swelling has been recorded.'
    );

    score -= 10;
  } else if (
    latestLog.woundStatus ===
    'drainage'
  ) {
    detectedRedFlags.push(
      'Wound drainage: Active fluid discharge has been recorded from the incision.'
    );

    score -= 25;
  }

  // ====================================================
  // PAIN AND MOBILITY TREND
  // ====================================================

  if (logs.length >= 2) {
    const previousLog =
      logs[logs.length - 2];

    const painChange =
      latestLog.painLevel -
      previousLog.painLevel;

    const mobilityChange =
      latestLog.mobilityMinutes -
      previousLog.mobilityMinutes;

    if (
      painChange > 0 &&
      mobilityChange < 0
    ) {
      clinicalInsights.push(
        `Negative recovery correlation: Pain increased by ${painChange} point(s) while mobility decreased by ${Math.abs(mobilityChange)} minute(s) during the latest recovery interval.`
      );

      score -= 10;
    } else if (
      painChange < 0 &&
      mobilityChange > 0
    ) {
      clinicalInsights.push(
        `Positive recovery correlation: Pain decreased by ${Math.abs(painChange)} point(s) while mobility increased by ${mobilityChange} minute(s).`
      );
    } else {
      clinicalInsights.push(
        `Pain is currently ${latestLog.painLevel}/10 and daily mobility is ${latestLog.mobilityMinutes} minutes.`
      );
    }
  } else {
    clinicalInsights.push(
      `Recovery baseline established with pain at ${latestLog.painLevel}/10 and mobility at ${latestLog.mobilityMinutes} minutes per day.`
    );
  }

  // ====================================================
  // STATUS CLASSIFICATION
  // ====================================================

  if (
    detectedRedFlags.length >= 2 ||
    score < 55 ||
    latestLog.temp > 101 ||
    latestLog.woundStatus ===
      'drainage'
  ) {
    status = 'CRITICAL_ACTION';

    statusText =
      'Urgent Clinical Review Required';

    recommendations.push(
      'Contact your healthcare team or on-call clinical service immediately.'
    );

    recommendations.push(
      'Avoid strenuous physical activity until reviewed by a healthcare professional.'
    );

    recommendations.push(
      'Continue monitoring temperature and vital signs closely.'
    );

    recommendations.push(
      'Keep the incision area clean, dry, and protected according to discharge instructions.'
    );
  } else if (
    detectedRedFlags.length > 0 ||
    score < 75
  ) {
    status =
      'DEVIATION_WARNING';

    statusText =
      'Early Recovery Deviation';

    recommendations.push(
      'Contact your clinic or healthcare provider to report the current recovery changes.'
    );

    recommendations.push(
      'Reduce strenuous activity and avoid pushing through severe pain.'
    );

    recommendations.push(
      'Review the prescribed medication schedule and avoid missed doses unless instructed otherwise by your healthcare provider.'
    );
  } else if (
    skippedMedLogs.length > 0 ||
    score < 90
  ) {
    status =
      'SLIGHT_PLATEAU';

    statusText =
      'Recovery Progress Plateau';

    recommendations.push(
      'Follow the prescribed medication schedule consistently.'
    );

    recommendations.push(
      'Maintain hydration and adequate rest.'
    );

    recommendations.push(
      'Record vital signs at consistent times each day.'
    );

    recommendations.push(
      'Use short and gentle mobility sessions as tolerated.'
    );
  } else {
    status = 'ON_TRACK';

    statusText =
      'On-Track Recovery';

    recommendations.push(
      'Continue following the prescribed medication and recovery instructions.'
    );

    recommendations.push(
      'Continue monitoring vital signs daily.'
    );

    recommendations.push(
      'Gradually increase mobility as tolerated and according to discharge instructions.'
    );
  }

  // ====================================================
  // SCORE NORMALIZATION
  // ====================================================

  score = Math.max(
    5,
    Math.min(100, score)
  );

  // ====================================================
  // DOCTOR CALL CHECKLIST
  // ====================================================

  if (
    detectedRedFlags.length > 0
  ) {
    doctorCallChecklist.push(
      `I am recovering from ${profile.dischargeCondition} and was discharged on ${profile.dischargeDate}.`
    );

    if (
      latestLog.temp >
      thresholds.tempMax
    ) {
      doctorCallChecklist.push(
        `My current temperature is ${latestLog.temp}°F.`
      );
    }

    if (
      latestLog.woundStatus !==
        'intact' &&
      latestLog.woundStatus !==
        'not_applicable'
    ) {
      doctorCallChecklist.push(
        `My wound status is currently recorded as ${latestLog.woundStatus}.`
      );
    }

    if (
      latestLog.painLevel >= 7
    ) {
      doctorCallChecklist.push(
        `My pain level is ${latestLog.painLevel} out of 10.`
      );
    }

    if (
      latestLog.heartRate >
      thresholds.hrMax
    ) {
      doctorCallChecklist.push(
        `My resting heart rate is ${latestLog.heartRate} beats per minute.`
      );
    }

    if (
      latestLog.systolic >
        thresholds.bpSystolicMax ||
      latestLog.systolic <
        thresholds.bpSystolicMin ||
      latestLog.diastolic >
        thresholds.bpDiastolicMax ||
      latestLog.diastolic <
        thresholds.bpDiastolicMin
    ) {
      doctorCallChecklist.push(
        `My blood pressure is ${latestLog.systolic}/${latestLog.diastolic} mmHg.`
      );
    }
  } else {
    doctorCallChecklist.push(
      `I am on Day ${latestLog.dayNumber} of recovery from ${profile.dischargeCondition}.`
    );

    doctorCallChecklist.push(
      `My temperature is ${latestLog.temp}°F, blood pressure is ${latestLog.systolic}/${latestLog.diastolic} mmHg, and heart rate is ${latestLog.heartRate} bpm.`
    );

    doctorCallChecklist.push(
      `My pain level is ${latestLog.painLevel}/10 and my daily mobility is ${latestLog.mobilityMinutes} minutes.`
    );
  }

  // ====================================================
  // SUMMARY
  // ====================================================

  const summary =
    detectedRedFlags.length > 0
      ? `Recovery warning indicators were detected on Day ${latestLog.dayNumber} after discharge. The recorded recovery data shows one or more deviations from the configured safety thresholds and should be reviewed according to the recommended actions.`
      : `Recovery is progressing within the configured physiological safety thresholds. Current medication adherence, vital signs, pain, mobility, and wound observations indicate a stable recovery trajectory.`;

  // ====================================================
  // FINAL RULE ENGINE RESPONSE
  // ====================================================

  return {
    score,
    status,
    statusText,
    summary,

    clinicalInsights:
      clinicalInsights.length > 0
        ? clinicalInsights
        : [
            'All recorded physiological parameters are currently within the configured safety thresholds.',
          ],

    detectedRedFlags,

    recommendations,

    doctorCallChecklist,

    lastAnalyzedLogId:
      latestLog.id,

    analyzedAt:
      new Date().toISOString(),
  };
}

// ======================================================
// VITE AND STATIC FILE MIDDLEWARE
// ======================================================

async function startServer() {
  if (
    process.env.NODE_ENV !==
    'production'
  ) {
    const vite =
      await createViteServer({
        server: {
          middlewareMode: true,
        },

        appType: 'spa',
      });

    app.use(vite.middlewares);
  } else {
    const distPath =
      path.join(
        process.cwd(),
        'dist'
      );

    app.use(
      express.static(distPath)
    );

    app.get('*', (req, res) => {
      res.sendFile(
        path.join(
          distPath,
          'index.html'
        )
      );
    });
  }

  app.listen(
    PORT,
    '0.0.0.0',
    () => {
      console.log(
        `Server listening at http://localhost:${PORT}`
      );
    }
  );
}

// ======================================================
// START SERVER
// ======================================================

startServer().catch((error) => {
  console.error(
    'Failed to start server:',
    error
  );

  process.exit(1);
});