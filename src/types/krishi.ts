export type PageRoute =
  | 'home'
  | 'sakha'
  | 'crop-doctor'
  | 'soil-health'
  | 'weather'
  | 'crop-management'
  | 'natural-farming'
  | 'awareness'
  | 'dashboard'
  | 'about'
  | 'contact';

export interface LanguageOption {
  code: string;
  bcp47: string;
  name: string;
  nativeName: string;
  greeting: string;
}

export interface LocationSelection {
  mode: 'gps' | 'manual';
  latitude: number;
  longitude: number;
  state: string;
  district: string;
  block: string;
  village: string;
  formattedAddress: string;
}

export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  pinHash: string;
  preferredLanguage: string;
  location: LocationSelection;
  farmSizeAcres: number;
  primarySoilType: string;
  createdAt: string;
}

export interface FarmerCropRecord {
  id: string;
  cropName: string;
  variety: string;
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Perennial';
  areaAcres: number;
  sowingDate: string;
  growthStage: string;
  waterSource: string;
  notes: string;
}

export interface SoilRecord {
  id: string;
  date: string;
  mode: 'photo' | 'lab';
  title: string;
  ph?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  organicCarbon?: number;
  summary: string;
  recommendations: string[];
}

export interface DiseaseDetectionRecord {
  id: string;
  date: string;
  cropName: string;
  probableIdentification: string;
  confidenceLevel: string;
  confidencePercent: number;
  severity: string;
  summary: string;
  actions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
  timestamp: string;
}

export interface ConsultationRecord {
  id: string;
  date: string;
  language: string;
  question: string;
  answer: string;
}

export interface FarmingReminder {
  id: string;
  title: string;
  cropName: string;
  dueDate: string;
  category: 'Irrigation' | 'Nutrient' | 'Inspection' | 'Harvest' | 'Soil Test';
  completed: boolean;
}

export interface SavedRecommendation {
  id: string;
  date: string;
  source: 'KRISHI SAKHA' | 'Crop Doctor' | 'Soil Health' | 'Weather' | 'Crop Guide';
  title: string;
  content: string;
}

export interface WeatherResponsePayload {
  provider: string;
  latitude: number;
  longitude: number;
  currentObservation: {
    observedAt: string;
    temperatureC: number | null;
    feelsLikeC: number | null;
    humidityPercent: number | null;
    rainfallMm: number;
    rainProbPercent: number;
    windSpeedKmh: number | null;
    windDirection: string;
    cloudCoverPercent: number | null;
    conditionText: string;
    uvIndex: number | null;
  };
  dailyForecast: Array<{
    date: string;
    maxTempC: number | null;
    minTempC: number | null;
    rainMm: number;
    rainProbPercent: number;
    humidityPercent: number | null;
    windSpeedKmh: number | null;
    conditionText: string;
  }>;
  publicAlerts: Array<{
    id: string;
    title: string;
    severity: string;
    areaName: string;
    description: string;
    instructions: string[];
    dataSource?: {
      publisher?: string;
      name?: string;
      authorityUri?: string;
    } | null;
  }>;
}
