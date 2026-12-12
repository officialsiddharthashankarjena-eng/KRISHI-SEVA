import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { buildContextualKnowledge } from './server/knowledgeBase.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ai = getGeminiClient();
const ttsAi = getTtsClient();

function getMapsApiKey(): string | null {
  const key = (process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY)?.trim();
  if (!key || key === 'MY_GOOGLE_MAPS_API_KEY') return null;
  return key;
}

function getActiveAiClient(): GoogleGenAI | null {
  return ai ?? getGeminiClient();
}

function getActiveTtsClient(): GoogleGenAI | null {
  return ttsAi ?? getTtsClient();
}

function parseDataUrlOrBase64(input: string, fallbackMime = 'image/jpeg'): { mimeType: string; data: string } {
  const trimmed = input.trim();
  const match = /^data:([^;]+);base64,(.+)$/s.exec(trimmed);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: fallbackMime, data: trimmed };
}

function extractReadableError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Unexpected AI service error';
  let status = 502;
  let cleanMessage = raw;

  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart >= 0) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed.error?.code) status = parsed.error.code;
      if (parsed.error?.message) cleanMessage = parsed.error.message;
    }
  } catch {
    // Use regex fallback below
  }

  const statusMatch = /\b(400|403|404|429|500|503)\b/.exec(raw);
  if (status === 502 && statusMatch) {
    status = Number(statusMatch[1]);
  }

  if (status === 503 || cleanMessage.toLowerCase().includes('high demand')) {
    return {
      status: 503,
      message: 'The AI service is experiencing temporary high demand. Please wait a moment and try again.',
    };
  }
  if (status === 429 || cleanMessage.toLowerCase().includes('quota')) {
    return {
      status: 429,
      message: 'API request quota reached right now. Please try again shortly or check your API key plan in Settings > Secrets.',
    };
  }
  if (status === 403 || cleanMessage.toLowerCase().includes('api_key_invalid')) {
    return {
      status,
      message: 'The configured GEMINI_API_KEY was rejected or lacks permission. Please verify it in Settings > Secrets.',
    };
  }

  return { status: status >= 400 && status < 600 ? status : 502, message: cleanMessage };
}

function handleAiError(res: Response, err: unknown, context: string) {
  console.error(`[KRISHI SEVA ${context}]`, err);
  const { status, message } = extractReadableError(err);
  return res.status(status).json({
    error: message,
    context,
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: unknown): boolean {
  if (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('INTERNAL') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('aborted') ||
    msg.includes('timed out') ||
    msg.includes('fetch failed')
  );
}

async function generateWithRetry(
  client: GoogleGenAI,
  params: {
    contents: any;
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: any;
    tools?: any[];
    preferFastLite?: boolean;
  }
) {
  const attempts: Array<{
    model: string;
    thinkingLevel: ThinkingLevel;
    delayMs: number;
    timeoutMs: number;
  }> = [
    {
      model: 'gemini-3.5-flash-lite',
      thinkingLevel: params.preferFastLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
      delayMs: 0,
      timeoutMs: 18000,
    },
    {
      model: 'gemini-4-hydrogen',
      thinkingLevel: ThinkingLevel.LOW,
      delayMs: 300,
      timeoutMs: 12000,
    },
    {
      model: 'gemini-3.5-flash-lite',
      thinkingLevel: ThinkingLevel.MINIMAL,
      delayMs: 800,
      timeoutMs: 15000,
    },
  ];

  let lastErr: unknown;
  for (const step of attempts) {
    if (step.delayMs > 0) {
      await sleep(step.delayMs);
    }
    try {
      const config: Record<string, any> = {
        thinkingConfig: { thinkingLevel: step.thinkingLevel },
        abortSignal: AbortSignal.timeout(step.timeoutMs),
      };
      if (params.systemInstruction) config.systemInstruction = params.systemInstruction;
      if (params.responseMimeType) config.responseMimeType = params.responseMimeType;
      if (params.responseSchema) config.responseSchema = params.responseSchema;
      if (params.tools) config.tools = params.tools;

      return await client.models.generateContent({
        model: step.model,
        contents: params.contents,
        config,
      });
    } catch (err) {
      lastErr = err;
      if (!isRetryableError(err)) {
        throw err;
      }
      console.warn(`[KRISHI SEVA retry] ${step.model} failed transiently, continuing...`);
    }
  }
  throw lastErr;
}

const app = express();
app.use(express.json({ limit: '18mb' }));

// 1. Health & configuration status (booleans only, never exposes keys)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(getActiveAiClient()),
    mapsConfigured: Boolean(getMapsApiKey()),
  });
});

// 2. KRISHI SAKHA — 24/7 Multilingual AI Farming Assistant
app.post('/api/chat', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'AI Assistant is in Demo Mode because GEMINI_API_KEY is not configured in the environment.',
    });
  }

  try {
    const {
      messages = [],
      language = 'English',
      locationContext = '',
      farmerContext = '',
      imageBase64,
      imageMimeType,
    } = req.body as {
      messages: Array<{ role: 'user' | 'assistant'; text?: string; content?: string }>;
      language?: string;
      locationContext?: string;
      farmerContext?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'At least one message is required.' });
    }

    // Sanitize conversation history: strip leading assistant greeting and ensure alternating user/model turns
    const recentMessages = messages
      .slice(-10)
      .map((m) => ({ role: m.role, text: (m.text ?? m.content ?? '').trim() }))
      .filter((m) => m.text);
    const normalized: Array<{ role: 'user' | 'model'; parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> }> = [];

    recentMessages.forEach((m, idx) => {
      const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
      if (normalized.length === 0 && role === 'model') {
        return; // Gemini contents must begin with a user turn
      }
      const isLastUser = idx === recentMessages.length - 1 && role === 'user';
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
      if (isLastUser && imageBase64) {
        const parsed = parseDataUrlOrBase64(imageBase64, imageMimeType || 'image/jpeg');
        parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
      }
      parts.push({ text: m.text });

      const prev = normalized[normalized.length - 1];
      if (prev && prev.role === role) {
        prev.parts.push(...parts);
      } else {
        normalized.push({ role, parts });
      }
    });

    if (normalized.length === 0) {
      return res.status(400).json({ error: 'Please enter a question for KRISHI SAKHA.' });
    }

    const recentUserTexts = recentMessages
      .filter((m) => m.role === 'user')
      .map((m) => m.text);
    const domainKnowledge = buildContextualKnowledge(recentUserTexts, farmerContext, locationContext);

    const systemInstruction = `You are KRISHI SAKHA, a deeply knowledgeable, intelligent, and practical AI agricultural & rural knowledge companion for Indian farmers on the KRISHI SEVA platform.

LANGUAGE REQUIREMENT:
- Respond strictly in "${language}" using its natural script and clear, warm, easy-to-follow explanations (define technical terms in simple words or parentheses).

FARMER CONTEXT:
- Location: ${locationContext || 'India (general advisory)'}
- Farmer Profile & Crops: ${farmerContext || 'Not specified'}

${domainKnowledge}

RESPONSE FORMATTING RULES:
- Start immediately with a clear, direct, helpful answer to the user's exact question.
- Use clean numbered steps (1., 2., 3.) or short bullet points (* ) and bold key quantities/names so a farmer can scan and act right away.
- When the user asks about a **crop problem, pest, disease, or plant disorder**, cover these clearly:
  1. **Identification & Likely Causes**
  2. **Severity & Urgency** (Low / Moderate / High + what to inspect)
  3. **Immediate Actions** (today's steps)
  4. **Natural & Organic / IPM Options** (exact preparation & safe timing; never claim natural means risk-free)
  5. **Scientific / ICAR-Aligned Alternatives** (with label-dosage, PPE, & waiting-period reminders)
  6. **Prevention & 3–7 Day Follow-Up Check**
- When the user asks about **calculations, unit conversions, fertilizer doses, government schemes, livestock/dairy, market/storage, or general non-agricultural questions** (math, science, technology, daily life, education), answer directly with complete step-by-step clarity WITHOUT forcing crop-disease headers.
- **MULTI-PURPOSE IMAGE SCANNING**: Whenever an image is attached—whether it shows a diseased crop, insect pest, bare soil, a Soil Health Card/lab report, a fertilizer/pesticide bag label, machinery, livestock, or a photo of a handwritten/printed question—read every visible detail, text, and number carefully and solve or explain it directly. (Only decline guessing exact pH/NPK numbers from bare dirt without a lab sheet; if the photo is blurry or unreadable, ask nicely for a sharper closer photo.)
- Only advise visiting a KVK / Soil Lab / Helpline (1800-180-1551) as an additional safeguard when severe outbreak, chemical dosing calibration, or lab verification is required—never as a way to dodge answering the question.`;

    const response = await generateWithRetry(client, {
      contents: normalized,
      systemInstruction,
    });

    return res.json({
      reply: response.text || 'I could not generate a response. Please try asking again.',
    });
  } catch (err) {
    return handleAiError(res, err, 'chat');
  }
});

// 3. CROP DOCTOR — Multimodal Crop Disease & Pest Identification
app.post('/api/crop-doctor', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Crop Doctor AI vision analysis requires GEMINI_API_KEY to be configured.',
    });
  }

  try {
    const { imageBase64, imageMimeType, cropName = '', symptoms = '', language = 'English' } = req.body as {
      imageBase64: string;
      imageMimeType?: string;
      cropName?: string;
      symptoms?: string;
      language?: string;
    };

    if (!imageBase64) {
      return res.status(400).json({ error: 'Please upload or capture a crop photograph for analysis.' });
    }

    const parsed = parseDataUrlOrBase64(imageBase64, imageMimeType || 'image/jpeg');

    const cropKnowledge = buildContextualKnowledge(
      [cropName, symptoms, 'pest disease natural ipm'],
      cropName
    );

    const prompt = `Analyze this agricultural plant/crop photograph carefully.
Farmer's language: ${language}. Return ALL human-readable string fields translated accurately into simple, easy-to-understand "${language}" (keep scientific name in Latin).
Crop name provided by farmer: ${cropName || 'Not specified'}.
Farmer notes: ${symptoms || 'None provided'}.

Reference Agronomy & IPM Context:
${cropKnowledge}

Rules:
- If the image is blurry, too dark, or does not clearly show plant symptoms, set confidenceLevel to "Low", explain what is unclear, and advise retaking a close-up daylight photo or visiting a Krishi Vigyan Kendra (KVK).
- Provide evidence-based, practical Indian agricultural guidance with actionable dosages/steps where standard (e.g., sticky traps, NSKE 5%, Trichoderma seed/soil rates).
- Never claim natural remedies work on every pest or are automatically harmless; note safe dilution/handling.
- Always include a clear preliminary disclaimer.`;

    const response = await generateWithRetry(client, {
      contents: {
        parts: [
          { inlineData: { mimeType: parsed.mimeType, data: parsed.data } },
          { text: prompt },
        ],
      },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          probableIdentification: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          category: { type: Type.STRING, description: 'Fungal, Bacterial, Viral, Insect Pest, Nutrient Deficiency, Abiotic Stress, or Unclear' },
          confidenceLevel: { type: Type.STRING, description: 'High, Moderate, or Low' },
          confidencePercent: { type: Type.INTEGER },
          severity: { type: Type.STRING, description: 'Mild, Moderate, Severe, or Unknown' },
          visibleSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
          possibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
          immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          naturalBiologicalControl: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedManagement: { type: Type.ARRAY, items: { type: Type.STRING } },
          preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
          seekExpertWhen: { type: Type.STRING },
          disclaimer: { type: Type.STRING },
        },
        required: [
          'probableIdentification',
          'scientificName',
          'category',
          'confidenceLevel',
          'confidencePercent',
          'severity',
          'visibleSymptoms',
          'possibleCauses',
          'immediateActions',
          'naturalBiologicalControl',
          'recommendedManagement',
          'preventiveMeasures',
          'seekExpertWhen',
          'disclaimer',
        ],
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsedJson);
  } catch (err) {
    return handleAiError(res, err, 'crop-doctor');
  }
});

// 4. SMART SOIL HEALTH ANALYSIS (Photo Visual Check OR Lab Report / Manual NPK)
app.post('/api/soil-analyze', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Soil Intelligence AI requires GEMINI_API_KEY to be configured.',
    });
  }

  try {
    const {
      mode,
      imageBase64,
      imageMimeType,
      labData,
      locationContext = '',
      language = 'English',
    } = req.body as {
      mode: 'photo' | 'lab';
      imageBase64?: string;
      imageMimeType?: string;
      labData?: {
        ph?: string;
        nitrogen?: string;
        phosphorus?: string;
        potassium?: string;
        organicCarbon?: string;
        ec?: string;
        micronutrients?: string;
        soilType?: string;
      };
      locationContext?: string;
      language?: string;
    };

    if (mode === 'photo') {
      if (!imageBase64) {
        return res.status(400).json({ error: 'Please upload a soil photograph.' });
      }
      const parsed = parseDataUrlOrBase64(imageBase64, imageMimeType || 'image/jpeg');

      const response = await generateWithRetry(client, {
        contents: {
          parts: [
            { inlineData: { mimeType: parsed.mimeType, data: parsed.data } },
            {
              text: `Analyze ONLY the visible physical surface characteristics of this soil photograph for an Indian farmer.
Language: ${language}. Location context: ${locationContext || 'India'}.
STRICT SCIENTIFIC RULE:
- Do NOT estimate, guess, or claim exact soil pH, Nitrogen (N), Phosphorus (P), Potassium (K), salinity (EC), or micronutrients from a photograph!
- Focus ONLY on visible indicators: soil texture/aggregation indicators (sandy, cloddy, loamy appearance), visible organic matter/crop residue, signs of surface crusting, waterlogging/poor drainage, erosion/runoff rills, or visible compaction/degradation.
- Explicitly explain in limitationsNotice why a laboratory test (like the Govt of India Soil Health Card test at a KVK or agricultural lab) is essential before applying chemical fertilizers.`,
            },
          ],
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            soilTextureIndicators: { type: Type.STRING },
            visibleOrganicMatter: { type: Type.STRING },
            erosionIndicators: { type: Type.STRING },
            surfaceCrusting: { type: Type.STRING },
            waterloggingIndicators: { type: Type.STRING },
            degradationSigns: { type: Type.STRING },
            practicalPhysicalSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            labTestingRecommendation: { type: Type.STRING },
            limitationsNotice: { type: Type.STRING },
          },
          required: [
            'soilTextureIndicators',
            'visibleOrganicMatter',
            'erosionIndicators',
            'surfaceCrusting',
            'waterloggingIndicators',
            'degradationSigns',
            'practicalPhysicalSteps',
            'labTestingRecommendation',
            'limitationsNotice',
          ],
        },
      });

      return res.json({ mode: 'photo', result: JSON.parse((response.text ?? '{}').trim()) });
    }

    // Lab Mode (from uploaded lab report photo OR manual verified lab numbers)
    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      const parsed = parseDataUrlOrBase64(imageBase64, imageMimeType || 'image/jpeg');
      parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
    }
    const soilKnowledge = buildContextualKnowledge(['soil ph npk organic carbon compost fertilizer'], '', locationContext);
    parts.push({
      text: `Interpret these verified laboratory soil test results for an Indian farmer in "${language}".
Location: ${locationContext || 'India'}.
Manual Soil-Test Inputs (if provided): ${JSON.stringify(labData || {})}.

ICAR Soil Health Card Reference:
${soilKnowledge}

If a lab report image is also attached, extract the measured values from the report image and combine them with any manually entered fields.
Return clear status evaluations (Low / Optimal / High with practical meaning using ICAR thresholds), recommended organic & balanced soil amendments (FYM, gypsum/lime if pH calls for it, zinc/boron if low), suitable crops for this soil profile in India, and a reminder to verify exact chemical dosing with local Krishi Vigyan Kendra (KVK) agronomists.`,
    });

    const response = await generateWithRetry(client, {
      contents: { parts },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          soilSummary: { type: Type.STRING },
          soilPhAssessment: { type: Type.STRING },
          nitrogenAssessment: { type: Type.STRING },
          phosphorusAssessment: { type: Type.STRING },
          potassiumAssessment: { type: Type.STRING },
          organicCarbonAssessment: { type: Type.STRING },
          micronutrientNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedAmendments: { type: Type.ARRAY, items: { type: Type.STRING } },
          suitableCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
          labVerificationNote: { type: Type.STRING },
        },
        required: [
          'soilSummary',
          'soilPhAssessment',
          'nitrogenAssessment',
          'phosphorusAssessment',
          'potassiumAssessment',
          'organicCarbonAssessment',
          'micronutrientNotes',
          'recommendedAmendments',
          'suitableCrops',
          'labVerificationNote',
        ],
      },
    });

    return res.json({ mode: 'lab', result: JSON.parse((response.text ?? '{}').trim()) });
  } catch (err) {
    return handleAiError(res, err, 'soil-analyze');
  }
});

// 5. SMART WEATHER TRACKER (Google Maps Weather API + Open-Meteo Real Meteorological Fallback)
function describeWmoCode(code: number): string {
  const map: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Light snow',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
  };
  return map[code] ?? 'Variable conditions';
}

app.get('/api/weather', async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const lang = String(req.query.lang || 'en');

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  }

  const mapsKey = getMapsApiKey();

  // Attempt 1: Google Maps Platform Weather API
  if (mapsKey) {
    try {
      const headers = {
        'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
      };
      const curUrl = new URL('https://weather.googleapis.com/v1/currentConditions:lookup');
      curUrl.searchParams.set('key', mapsKey);
      curUrl.searchParams.set('location.latitude', String(lat));
      curUrl.searchParams.set('location.longitude', String(lng));

      const forecastUrl = new URL('https://weather.googleapis.com/v1/forecast/days:lookup');
      forecastUrl.searchParams.set('key', mapsKey);
      forecastUrl.searchParams.set('location.latitude', String(lat));
      forecastUrl.searchParams.set('location.longitude', String(lng));
      forecastUrl.searchParams.set('days', '7');

      const alertsUrl = new URL('https://weather.googleapis.com/v1/publicAlerts:lookup');
      alertsUrl.searchParams.set('key', mapsKey);
      alertsUrl.searchParams.set('location.latitude', String(lat));
      alertsUrl.searchParams.set('location.longitude', String(lng));
      alertsUrl.searchParams.set('languageCode', lang);

      const [curRes, fcRes, alRes] = await Promise.all([
        fetch(curUrl.toString(), { headers }),
        fetch(forecastUrl.toString(), { headers }),
        fetch(alertsUrl.toString(), { headers }),
      ]);

      if (curRes.ok && fcRes.ok) {
        const cur = await curRes.json() as any;
        const fc = await fcRes.json() as any;
        const al = alRes.ok ? await alRes.json() as any : { weatherAlerts: [] };

        const currentObservation = {
          observedAt: cur.currentTime || new Date().toISOString(),
          temperatureC: cur.temperature?.degrees ?? null,
          feelsLikeC: cur.feelsLikeTemperature?.degrees ?? null,
          humidityPercent: cur.relativeHumidity ?? null,
          rainfallMm: cur.precipitation?.qpf?.quantity ?? 0,
          rainProbPercent: cur.precipitation?.probability?.percent ?? 0,
          windSpeedKmh: cur.wind?.speed?.value ?? null,
          windDirection: cur.wind?.direction?.cardinal ?? '',
          cloudCoverPercent: cur.cloudCover ?? null,
          conditionText: cur.weatherCondition?.description?.text ?? 'Clear',
          uvIndex: cur.uvIndex ?? null,
        };

        const dailyForecast = (fc.forecastDays || []).map((d: any) => ({
          date: `${d.displayDate?.year}-${String(d.displayDate?.month).padStart(2, '0')}-${String(d.displayDate?.day).padStart(2, '0')}`,
          maxTempC: d.maxTemperature?.degrees ?? null,
          minTempC: d.minTemperature?.degrees ?? null,
          rainMm: d.daytimeForecast?.precipitation?.qpf?.quantity ?? 0,
          rainProbPercent: d.daytimeForecast?.precipitation?.probability?.percent ?? 0,
          humidityPercent: d.daytimeForecast?.relativeHumidity ?? null,
          windSpeedKmh: d.daytimeForecast?.wind?.speed?.value ?? null,
          conditionText: d.daytimeForecast?.weatherCondition?.description?.text ?? 'Variable',
        }));

        const publicAlerts = (al.weatherAlerts || []).map((a: any) => ({
          id: a.alertId,
          title: a.alertTitle?.text || a.eventType,
          severity: a.severity || 'MODERATE',
          areaName: a.areaName || '',
          description: a.description || '',
          instructions: a.instruction || [],
          dataSource: a.dataSource || null,
        }));

        return res.json({
          provider: 'Google Maps Platform Weather API',
          latitude: lat,
          longitude: lng,
          currentObservation,
          dailyForecast,
          publicAlerts,
        });
      }
    } catch (e) {
      console.warn('[Weather] Google Maps Weather API fallback to Open-Meteo:', e);
    }
  }

  // Attempt 2: Real meteorological fallback via Open-Meteo API
  try {
    const omUrl = new URL('https://api.open-meteo.com/v1/forecast');
    omUrl.searchParams.set('latitude', String(lat));
    omUrl.searchParams.set('longitude', String(lng));
    omUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,cloud_cover,wind_speed_10m,weather_code'
    );
    omUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean'
    );
    omUrl.searchParams.set('timezone', 'auto');
    omUrl.searchParams.set('forecast_days', '7');

    const omRes = await fetch(omUrl.toString());
    if (!omRes.ok) {
      throw new Error(`Meteorological service returned HTTP ${omRes.status}`);
    }
    const om = await omRes.json() as any;
    const c = om.current || {};
    const d = om.daily || {};

    const currentObservation = {
      observedAt: c.time || new Date().toISOString(),
      temperatureC: c.temperature_2m ?? null,
      feelsLikeC: c.apparent_temperature ?? null,
      humidityPercent: c.relative_humidity_2m ?? null,
      rainfallMm: c.rain ?? c.precipitation ?? 0,
      rainProbPercent: d.precipitation_probability_max?.[0] ?? 0,
      windSpeedKmh: c.wind_speed_10m ?? null,
      windDirection: '',
      cloudCoverPercent: c.cloud_cover ?? null,
      conditionText: describeWmoCode(Number(c.weather_code ?? 0)),
      uvIndex: null,
    };

    const dailyForecast = (d.time || []).map((dateStr: string, idx: number) => ({
      date: dateStr,
      maxTempC: d.temperature_2m_max?.[idx] ?? null,
      minTempC: d.temperature_2m_min?.[idx] ?? null,
      rainMm: d.precipitation_sum?.[idx] ?? 0,
      rainProbPercent: d.precipitation_probability_max?.[idx] ?? 0,
      humidityPercent: d.relative_humidity_2m_mean?.[idx] ?? null,
      windSpeedKmh: d.wind_speed_10m_max?.[idx] ?? null,
      conditionText: describeWmoCode(Number(d.weather_code?.[idx] ?? 0)),
    }));

    return res.json({
      provider: 'Open-Meteo Meteorological Service',
      latitude: lat,
      longitude: lng,
      currentObservation,
      dailyForecast,
      publicAlerts: [],
    });
  } catch (err) {
    console.error('[Weather Error]', err);
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch live weather data.',
    });
  }
});

// 6. Reverse Geocode Coordinates (Server-side to prevent CORS issues)
app.get('/api/geocode', async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: 'Valid lat/lng required.' });
  }

  const mapsKey = getMapsApiKey();
  if (mapsKey) {
    try {
      const geoUrl = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      geoUrl.searchParams.set('latlng', `${lat},${lng}`);
      geoUrl.searchParams.set('key', mapsKey);
      const r = await fetch(geoUrl.toString());
      if (r.ok) {
        const data = await r.json() as any;
        if (data.status === 'OK' && data.results?.[0]) {
          const components = data.results[0].address_components || [];
          const findComp = (t: string) => components.find((c: any) => c.types?.includes(t))?.long_name || '';
          return res.json({
            formattedAddress: data.results[0].formatted_address,
            state: findComp('administrative_area_level_1'),
            district: findComp('administrative_area_level_2') || findComp('administrative_area_level_3'),
            locality: findComp('locality') || findComp('sublocality'),
          });
        }
      }
    } catch (e) {
      console.warn('[Geocode] Maps Geocoding fallback:', e);
    }
  }

  try {
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`;
    const r = await fetch(nomUrl, {
      headers: { 'User-Agent': 'KrishiSeva-SmartAgri/1.0' },
    });
    if (r.ok) {
      const data = await r.json() as any;
      const addr = data.address || {};
      return res.json({
        formattedAddress: data.display_name || `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
        state: addr.state || '',
        district: addr.state_district || addr.county || '',
        locality: addr.village || addr.town || addr.city || '',
      });
    }
  } catch (e) {
    console.warn('[Geocode] Nominatim fallback failed:', e);
  }

  return res.json({
    formattedAddress: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
    state: '',
    district: '',
    locality: '',
  });
});

// 7. Weather-to-Farming AI Advisory
app.post('/api/weather-advice', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'AI Weather Advisory requires GEMINI_API_KEY to be configured.',
    });
  }

  try {
    const { weatherData, locationName, crops = [], language = 'English' } = req.body as {
      weatherData: unknown;
      locationName: string;
      crops?: string[];
      language?: string;
    };

    if (!weatherData) {
      return res.status(400).json({ error: 'Weather data is required for AI weather advice.' });
    }

    const response = await generateWithRetry(client, {
      contents: `You are KRISHI SAKHA agricultural meteorologist.
Interpret this REAL meteorological data (explicitly respecting the difference between observed current conditions and 7-day forecast probabilities) for an Indian farmer.
Location: ${locationName}.
Farmer's crops: ${crops.length ? crops.join(', ') : 'General seasonal crops'}.
Response Language: ${language}.
Weather JSON: ${JSON.stringify(weatherData)}

Provide clear, practical recommendations and explicit extreme weather risk flags (heatwave if >= 40°C, heavy rain if >= 35mm/day, drought/dry spell if 0mm rain + low humidity).`,
      preferFastLite: true,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          irrigationAdvice: { type: Type.STRING },
          fertilizerTiming: { type: Type.STRING },
          rainCropProtection: { type: Type.STRING },
          harvestingPrecautions: { type: Type.STRING },
          pestDiseaseRiskAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
          extremeWeatherAlerts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                severity: { type: Type.STRING },
                message: { type: Type.STRING },
              },
              required: ['type', 'severity', 'message'],
            },
          },
        },
        required: [
          'irrigationAdvice',
          'fertilizerTiming',
          'rainCropProtection',
          'harvestingPrecautions',
          'pestDiseaseRiskAlerts',
          'extremeWeatherAlerts',
        ],
      },
    });

    return res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    return handleAiError(res, err, 'weather-advice');
  }
});

// 8. CROP MANAGEMENT 11-STAGE PLANNER
app.post('/api/crop-plan', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Personalized Crop Management AI requires GEMINI_API_KEY to be configured.',
    });
  }

  try {
    const {
      crop,
      state,
      district,
      season,
      soilType,
      waterSource,
      variety = '',
      soilNotes = '',
      language = 'English',
    } = req.body as Record<string, string>;

    const planKnowledge = buildContextualKnowledge([crop, season, soilType, waterSource, soilNotes], crop, `${district}, ${state}`);

    const response = await generateWithRetry(client, {
      contents: `Generate a complete, practical 11-stage Indian crop management guide in "${language}".
Crop: ${crop}
Location: ${district}, ${state}, India
Season: ${season}
Soil Type: ${soilType}
Water Source: ${waterSource}
Preferred Variety: ${variety || 'Recommend regionally suited ICAR / SAU certified varieties'}
Soil Test / Resource Notes: ${soilNotes || 'Standard smallholder farm resources'}

Reference Regional Agronomy Context:
${planKnowledge}`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          stages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stageTitle: { type: Type.STRING },
                timing: { type: Type.STRING },
                guidance: { type: Type.STRING },
                keyChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['stageTitle', 'timing', 'guidance', 'keyChecklist'],
            },
          },
          sustainabilityTip: { type: Type.STRING },
        },
        required: ['overview', 'stages', 'sustainabilityTip'],
      },
    });

    return res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    return handleAiError(res, err, 'crop-plan');
  }
});

// 9. FARMER AWARENESS — Grounded Search for Verified Govt Schemes & Advisories
app.post('/api/knowledge-search', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Live advisory search requires GEMINI_API_KEY to be configured.',
    });
  }

  try {
    const { query, state = 'India', language = 'English' } = req.body as {
      query: string;
      state?: string;
      language?: string;
    };

    try {
      const response = await client.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Search and summarize verified Government of India agricultural information, schemes, or IMD/ICAR advisories for: "${query}" (Region: ${state}).
Respond clearly in "${language}" for an Indian farmer, prioritizing official government portals (.gov.in / .nic.in / icar.org.in / imd.gov.in).`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: AbortSignal.timeout(6000),
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = chunks
        .map((c: any) => c.web)
        .filter((w: any) => w && w.uri)
        .map((w: any) => ({ uri: w.uri, title: w.title || w.uri }));

      return res.json({
        summary: response.text || '',
        sources,
      });
    } catch (searchErr) {
      // If Google Search grounding quota (429) or 503 occurs, gracefully generate verified scheme guidance + official portals
      console.warn('[knowledge-search] Google Search grounding unavailable, using standard Gemini fallback:', searchErr instanceof Error ? searchErr.message : searchErr);
      const schemeKnowledge = buildContextualKnowledge([query, 'scheme subsidy portal'], '', state);
      const fallbackResp = await generateWithRetry(client, {
        contents: `Provide accurate, well-structured guidance for an Indian farmer asking: "${query}" (State: ${state}).
Respond strictly in "${language}". Do NOT invent live/today prices or unverified numbers; instead explain the verified scheme rules/guidelines and tell the farmer which official Government of India portal to check for today's latest figures.

Verified Reference Context:
${schemeKnowledge}`,
      });

      return res.json({
        summary: fallbackResp.text || '',
        sources: [
          { uri: 'https://agricoop.nic.in/', title: 'Ministry of Agriculture & Farmers Welfare (agricoop.nic.in)' },
          { uri: 'https://pmkisan.gov.in/', title: 'PM-KISAN Official Portal (pmkisan.gov.in)' },
          { uri: 'https://pmfby.gov.in/', title: 'Pradhan Mantri Fasal Bima Yojana (pmfby.gov.in)' },
          { uri: 'https://icar.org.in/', title: 'ICAR Research & Seasonal Advisories (icar.org.in)' },
        ],
      });
    }
  } catch (err) {
    return handleAiError(res, err, 'knowledge-search');
  }
});

// 10. TEXT-TO-SPEECH (gemini-3.8-flash-lite-tts on v1beta)
app.post('/api/tts', async (req: Request, res: Response) => {
  const ttsClient = getActiveTtsClient();
  if (!ttsClient) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Voice audio synthesis requires GEMINI_API_KEY.',
    });
  }

  try {
    const { text, language = 'English' } = req.body as { text: string; language?: string };
    if (!text?.trim()) {
      return res.status(400).json({ error: 'Text is required for audio synthesis.' });
    }

    // Keep speech concise and clean (strip markdown formatting)
    const cleanText = text
      .replace(/[#*_`>~]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1800);

    const response = await ttsClient.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: `Warm, clear, patient Indian agricultural advisor speaking naturally in ${language}`,
              },
            },
          ],
        },
      ],
      config: {
        abortSignal: AbortSignal.timeout(15000),
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: 'No audio returned by speech synthesizer.' });
    }

    return res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (err) {
    return handleAiError(res, err, 'tts');
  }
});

// 11. AUDIO TRANSCRIPTION (gemini-3.5-transcribe)
app.post('/api/transcribe', async (req: Request, res: Response) => {
  const client = getActiveAiClient();
  if (!client) {
    return res.status(503).json({
      code: 'DEMO_MODE_NO_KEY',
      error: 'Voice transcription requires GEMINI_API_KEY.',
    });
  }

  try {
    const { audioBase64, mimeType = 'audio/webm', language = 'English' } = req.body as {
      audioBase64: string;
      mimeType?: string;
      language?: string;
    };

    if (!audioBase64) {
      return res.status(400).json({ error: 'Audio recording is required.' });
    }

    const parsed = parseDataUrlOrBase64(audioBase64, mimeType);

    const response = await client.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          { inlineData: { mimeType: parsed.mimeType, data: parsed.data } },
          {
            text: `Transcribe this Indian farmer's voice message accurately. Expected language: ${language}. Output only the transcribed text in its native script without extra commentary.`,
          },
        ],
      },
      config: {
        abortSignal: AbortSignal.timeout(15000),
      },
    });

    return res.json({
      transcript: (response.text || '').trim(),
    });
  } catch (err) {
    return handleAiError(res, err, 'transcribe');
  }
});

// Catch unknown /api routes & Express middleware errors as JSON (never <!DOCTYPE html>)
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Requested API route was not found.' });
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (!req.path.startsWith('/api')) {
    return next(err);
  }
  const anyErr = err as { status?: number; type?: string; message?: string };
  if (anyErr?.type === 'entity.too.large' || anyErr?.status === 413) {
    return res.status(413).json({
      error: 'The uploaded image is too large. Please try a smaller or cropped photograph.',
    });
  }
  if (anyErr?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request format sent to AI server.' });
  }
  return res.status(anyErr?.status || 500).json({
    error: anyErr?.message || 'Unexpected AI server error. Please try again.',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KRISHI SEVA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
