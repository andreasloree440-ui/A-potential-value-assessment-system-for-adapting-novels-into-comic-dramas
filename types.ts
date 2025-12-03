export interface Scene {
  id: string;
  title: string;
  description: string;
  visualPrompt: string;
  type: 'Growth' | 'Resource' | 'Face-slapping' | 'Status' | 'Emotional';
  impactScore: number; // 1-10
}

export interface DimensionScore {
  score: number; // 1-100
  analysis: string;
  strengths: string[];
  weaknesses: string[];
}

export interface ThrillRhythmPoint {
  chapter: number;
  thrillLevel: number; // 0-100
  eventType: string;
}

export interface EvaluationResult {
  title: string;
  summary: string;
  overallScore: number;
  dimensions: {
    highPoints: DimensionScore;
    characters: DimensionScore;
    plot: DimensionScore;
    adaptation: DimensionScore;
  };
  thrillRhythm: ThrillRhythmPoint[];
  famousScenes: Scene[];
  adaptationVerdict: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}
