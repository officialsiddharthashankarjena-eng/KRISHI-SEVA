import {
  ConsultationRecord,
  DiseaseDetectionRecord,
  FarmerCropRecord,
  FarmerProfile,
  FarmingReminder,
  SavedRecommendation,
  SoilRecord,
} from '../types/krishi';

const STORAGE_KEY = 'krishi_seva_workspace_v1';

export interface WorkspaceState {
  isAuthenticated: boolean;
  profile: FarmerProfile;
  crops: FarmerCropRecord[];
  soilRecords: SoilRecord[];
  diseaseHistory: DiseaseDetectionRecord[];
  consultations: ConsultationRecord[];
  reminders: FarmingReminder[];
  savedRecommendations: SavedRecommendation[];
}

export function createDefaultState(): WorkspaceState {
  return {
    isAuthenticated: false,
    profile: {
      id: 'farmer-default',
      name: 'Ramesh Kumar',
      phone: '',
      pinHash: '',
      preferredLanguage: 'en',
      location: {
        mode: 'manual',
        latitude: 30.901,
        longitude: 75.8573,
        state: 'Punjab',
        district: 'Ludhiana',
        block: 'Jagraon',
        village: 'Sidhwan Bet',
        formattedAddress: 'Jagraon Block, Ludhiana, Punjab, India',
      },
      farmSizeAcres: 3.5,
      primarySoilType: 'Alluvial Loam',
      createdAt: new Date().toISOString(),
    },
    crops: [
      {
        id: 'crop-1',
        cropName: 'Wheat (HD-2967)',
        variety: 'HD-2967',
        season: 'Rabi',
        areaAcres: 2.0,
        sowingDate: '2026-11-12',
        growthStage: 'Crown Root Initiation (CRI)',
        waterSource: 'Tube Well + Canal',
        notes: 'First irrigation scheduled 21 days after sowing.',
      },
      {
        id: 'crop-2',
        cropName: 'Mustard (Pusa Bold)',
        variety: 'Pusa Bold',
        season: 'Rabi',
        areaAcres: 1.5,
        sowingDate: '2026-10-25',
        growthStage: 'Vegetative / Branching',
        waterSource: 'Drip / Sprinkler',
        notes: 'Monitor for painted bug and early aphids.',
      },
    ],
    soilRecords: [],
    diseaseHistory: [],
    consultations: [],
    reminders: [
      {
        id: 'rem-1',
        title: 'Inspect lower wheat leaves for yellow rust signs',
        cropName: 'Wheat (HD-2967)',
        dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
        category: 'Inspection',
        completed: false,
      },
      {
        id: 'rem-2',
        title: 'Collect composite soil sample for Rabi/Kharif KVK Soil Health Card test',
        cropName: 'Farm Plot A',
        dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
        category: 'Soil Test',
        completed: false,
      },
    ],
    savedRecommendations: [],
  };
}

export function loadWorkspaceState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile || {}),
        location: {
          ...defaults.profile.location,
          ...(parsed.profile?.location || {}),
        },
      },
      crops: Array.isArray(parsed.crops) ? parsed.crops : defaults.crops,
      soilRecords: Array.isArray(parsed.soilRecords) ? parsed.soilRecords : [],
      diseaseHistory: Array.isArray(parsed.diseaseHistory) ? parsed.diseaseHistory : [],
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
      savedRecommendations: Array.isArray(parsed.savedRecommendations) ? parsed.savedRecommendations : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully
  }
}

export function clearWorkspaceState(): WorkspaceState {
  const fresh = createDefaultState();
  saveWorkspaceState(fresh);
  return fresh;
}
