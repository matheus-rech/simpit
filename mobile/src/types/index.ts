export type GameState = 
  | 'menu'
  | 'tutorial'
  | 'calibrating'
  | 'level_briefing'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'game_over'
  | 'anatomy_learning';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type SurgicalInstrument = 
  | 'endoscope'
  | 'suction'
  | 'curette'
  | 'drill'
  | 'doppler'
  | 'bipolar';

export type GestureType = 
  | 'none'
  | 'pinch'
  | 'grip'
  | 'point'
  | 'spread';

export type FellowshipGrade = 
  | 'fellowship'
  | 'senior_resident'
  | 'junior_resident'
  | 'needs_review';

export type CollisionSeverity = 'minor' | 'moderate' | 'severe' | 'fatal';

export interface Objective {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progress: number;
}

export interface LevelData {
  id: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  objectives: Objective[];
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
}

export interface Vitals {
  heartRate: number;
  systolicBP: number;
  diastolicBP: number;
  bloodLoss: number;
  spO2: number;
}

export interface GameScore {
  timeElapsed: number;
  collisions: number;
  fatalCollisions: number;
  objectiveProgress: number;
  efficiency: number;
  steadiness: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  fellowshipGrade: FellowshipGrade;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface EndoscopeState {
  tipPosition: Vector3D;
  insertionDepth: number;
  angle: number;
  rotation: number;
  velocity: Vector3D;
}

export interface Collision {
  structure: string;
  severity: CollisionSeverity;
  position: Vector3D;
  isFatal: boolean;
}

export interface TremorData {
  samples: number[];
  averageTremor: number;
  steadinessScore: number;
  isExcessive: boolean;
}

export interface ReplayFrame {
  timestamp: number;
  tipPosition: Vector3D;
  insertionDepth: number;
  scopeAngle: number;
  collision: boolean;
}

export interface CalibrationState {
  isCalibrationSampling: boolean;
  calibrationProgress: number;
  calibrationStepComplete: boolean;
}
