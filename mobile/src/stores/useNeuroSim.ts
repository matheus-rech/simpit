import { create } from 'zustand';
import type {
  GameState,
  LevelData,
  Vitals,
  GameScore,
  EndoscopeState,
  Collision,
  TremorData,
  ReplayFrame,
  SurgicalInstrument,
  GestureType,
  CalibrationState,
} from '../types';

const INITIAL_LEVELS: LevelData[] = [
  {
    id: 1,
    title: 'Nasal Navigation',
    description: 'Navigate through the nasal cavity to reach the sphenoid sinus without causing mucosal trauma. Master endoscope control and hand steadiness.',
    difficulty: 'Beginner',
    objectives: [
      { id: 'reach_sphenoid', title: 'Reach Sphenoid Sinus', description: 'Navigate to the sphenoid sinus (>9cm depth)', completed: false, progress: 0 },
      { id: 'avoid_trauma', title: 'Avoid Mucosal Trauma', description: 'Complete without major collisions', completed: false, progress: 100 },
      { id: 'time_limit', title: 'Complete in 2 Minutes', description: 'Finish within the time limit', completed: false, progress: 0 },
    ],
    unlocked: true,
    completed: false,
    bestScore: 0
  },
  {
    id: 2,
    title: 'Sphenoidotomy',
    description: 'Identify and safely open the sphenoid ostium. Recognize the carotid prominences on the lateral sphenoid walls.',
    difficulty: 'Intermediate',
    objectives: [
      { id: 'identify_ostium', title: 'Identify Sphenoid Ostium', description: 'Use 30° scope between 5-8cm depth', completed: false, progress: 0 },
      { id: 'enter_sinus', title: 'Enter Sphenoid Sinus', description: 'Safely enter the sphenoid sinus', completed: false, progress: 0 },
      { id: 'avoid_carotid', title: 'Avoid Carotid Injury', description: 'No contact with carotid arteries', completed: false, progress: 100 },
    ],
    unlocked: false,
    completed: false,
    bestScore: 0
  },
  {
    id: 3,
    title: 'Medial Wall Cavernous Sinus Resection',
    description: 'Identify the medial wall of the cavernous sinus and safely resect pituitary adenoma with cavernous sinus invasion.',
    difficulty: 'Advanced',
    objectives: [
      { id: 'access_tumor', title: 'Identify Cavernous Sinus', description: 'Locate medial wall of cavernous sinus', completed: false, progress: 0 },
      { id: 'preserve_structures', title: 'Preserve Carotid Artery', description: 'Avoid ICA injury during resection', completed: false, progress: 100 },
      { id: 'complete_resection', title: 'Complete Tumor Resection', description: 'Resect adenoma from cavernous sinus', completed: false, progress: 0 },
    ],
    unlocked: false,
    completed: false,
    bestScore: 0
  },
  {
    id: 4,
    title: 'ICA Injury Management',
    description: 'Recognize and manage catastrophic ICA injury. Learn emergency hemostasis techniques.',
    difficulty: 'Expert',
    objectives: [
      { id: 'control_bleeding', title: 'Apply Hemostasis', description: 'Control arterial hemorrhage', completed: false, progress: 0 },
      { id: 'maintain_vitals', title: 'Maintain Patient Stability', description: 'Keep vitals within safe range', completed: false, progress: 100 },
      { id: 'complete_procedure', title: 'Abort Safely', description: 'Complete emergency protocol', completed: false, progress: 0 },
    ],
    unlocked: false,
    completed: false,
    bestScore: 0
  },
  {
    id: 5,
    title: 'ICG Verification',
    description: 'Use ICG fluorescence to verify complete tumor removal and confirm carotid artery integrity.',
    difficulty: 'Expert',
    objectives: [
      { id: 'icg_injection', title: 'Administer ICG', description: 'Properly administer ICG contrast', completed: false, progress: 0 },
      { id: 'verify_resection', title: 'Confirm Complete Resection', description: 'No residual tumor in cavernous sinus', completed: false, progress: 0 },
      { id: 'check_vasculature', title: 'Verify ICA Integrity', description: 'Confirm carotid blood flow', completed: false, progress: 0 },
    ],
    unlocked: false,
    completed: false,
    bestScore: 0
  },
];

const INITIAL_VITALS: Vitals = {
  heartRate: 72,
  systolicBP: 120,
  diastolicBP: 80,
  bloodLoss: 0,
  spO2: 99
};

const INITIAL_SCORE: GameScore = {
  timeElapsed: 0,
  collisions: 0,
  fatalCollisions: 0,
  objectiveProgress: 0,
  efficiency: 100,
  steadiness: 100,
  grade: 'A',
  fellowshipGrade: 'fellowship'
};

const INITIAL_ENDOSCOPE: EndoscopeState = {
  tipPosition: { x: 0, y: 0, z: 0 },
  insertionDepth: 0,
  angle: 0,
  rotation: 0,
  velocity: { x: 0, y: 0, z: 0 }
};

const INITIAL_TREMOR: TremorData = {
  samples: [],
  averageTremor: 0,
  steadinessScore: 100,
  isExcessive: false
};

export interface NeuroSimState extends CalibrationState {
  gameState: GameState;
  currentLevel: number;
  levels: LevelData[];
  
  endoscopeState: EndoscopeState;
  scopeAngle: number;
  handConfidence: number;
  
  vitals: Vitals;
  score: GameScore;
  
  currentCollision: Collision | null;
  
  tremorData: TremorData;
  replayFrames: ReplayFrame[];
  isReplaying: boolean;
  replayIndex: number;
  icaInjuryActive: boolean;
  
  currentInstrument: SurgicalInstrument;
  currentGesture: GestureType;
  pinchStrength: number;
  bloodOpacity: number;
  isSuctionActive: boolean;
  
  tutorialStep: number;
  tutorialSkipped: boolean;
  
  setGameState: (state: GameState) => void;
  selectLevel: (levelId: number) => void;
  startLevel: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  exitToMenu: () => void;
  
  setScopeAngle: (angle: number) => void;
  setHandConfidence: (confidence: number) => void;
  
  updateVitals: (collision: Collision | null) => void;
  
  completeLevel: () => void;
  gameOver: () => void;
  
  updateTimer: () => void;
  resetGame: () => void;
  unlockLevel: (levelId: number) => void;
  
  triggerIcaInjury: () => void;
  clearIcaInjury: () => void;
  
  setInstrument: (instrument: SurgicalInstrument) => void;
  
  startTutorial: () => void;
  nextTutorialStep: () => void;
  prevTutorialStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  startAnatomyLearning: () => void;
}

export const useNeuroSim = create<NeuroSimState>((set, get) => ({
  gameState: 'menu',
  currentLevel: 1,
  levels: INITIAL_LEVELS,
  
  endoscopeState: INITIAL_ENDOSCOPE,
  scopeAngle: 0,
  handConfidence: 0,
  
  vitals: INITIAL_VITALS,
  score: INITIAL_SCORE,
  
  currentCollision: null,
  
  tremorData: INITIAL_TREMOR,
  replayFrames: [],
  isReplaying: false,
  replayIndex: 0,
  icaInjuryActive: false,
  
  currentInstrument: 'endoscope',
  currentGesture: 'none',
  pinchStrength: 0,
  bloodOpacity: 0,
  isSuctionActive: false,
  
  isCalibrationSampling: false,
  calibrationProgress: 0,
  calibrationStepComplete: false,
  
  tutorialStep: 0,
  tutorialSkipped: false,
  
  setGameState: (state) => set({ gameState: state }),
  
  selectLevel: (levelId) => {
    const { levels } = get();
    const level = levels.find(l => l.id === levelId);
    if (level && level.unlocked) {
      set({ 
        currentLevel: levelId,
        gameState: 'level_briefing'
      });
    }
  },
  
  startLevel: () => {
    const { currentLevel, levels } = get();
    
    const updatedLevels = levels.map(l => 
      l.id === currentLevel 
        ? { ...l, objectives: l.objectives.map(o => ({ ...o, completed: false, progress: o.id.includes('avoid') ? 100 : 0 })) }
        : l
    );
    
    set({ 
      gameState: 'playing',
      vitals: { ...INITIAL_VITALS },
      score: { ...INITIAL_SCORE },
      currentCollision: null,
      levels: updatedLevels,
      tremorData: INITIAL_TREMOR,
      replayFrames: [],
      isReplaying: false,
      replayIndex: 0,
      icaInjuryActive: false,
      currentInstrument: 'endoscope',
      currentGesture: 'none',
      pinchStrength: 0,
      bloodOpacity: 0,
      isSuctionActive: false,
      isCalibrationSampling: false,
      calibrationProgress: 0,
      calibrationStepComplete: false,
      endoscopeState: INITIAL_ENDOSCOPE
    });
  },
  
  pauseGame: () => set({ gameState: 'paused' }),
  resumeGame: () => set({ gameState: 'playing' }),
  
  exitToMenu: () => {
    set({ 
      gameState: 'menu',
      currentCollision: null
    });
  },
  
  setScopeAngle: (angle) => set({ scopeAngle: angle }),
  
  setHandConfidence: (confidence) => set({ handConfidence: confidence }),
  
  updateVitals: (collision) => {
    const { vitals, score } = get();
    let newVitals = { ...vitals };
    let newScore = { ...score };
    
    if (collision) {
      newScore.collisions++;
      
      switch (collision.severity) {
        case 'minor':
          newVitals.heartRate = Math.min(120, newVitals.heartRate + 5);
          newVitals.bloodLoss += 5;
          newScore.efficiency = Math.max(0, newScore.efficiency - 2);
          break;
        case 'moderate':
          newVitals.heartRate = Math.min(140, newVitals.heartRate + 15);
          newVitals.systolicBP = Math.min(160, newVitals.systolicBP + 10);
          newVitals.bloodLoss += 20;
          newScore.efficiency = Math.max(0, newScore.efficiency - 5);
          break;
        case 'severe':
          newVitals.heartRate = Math.min(160, newVitals.heartRate + 30);
          newVitals.systolicBP = Math.max(80, newVitals.systolicBP - 20);
          newVitals.bloodLoss += 100;
          newVitals.spO2 = Math.max(85, newVitals.spO2 - 5);
          newScore.efficiency = Math.max(0, newScore.efficiency - 15);
          break;
        case 'fatal':
          newVitals.heartRate = 180;
          newVitals.systolicBP = 60;
          newVitals.bloodLoss += 500;
          newVitals.spO2 = 70;
          newScore.fatalCollisions++;
          newScore.efficiency = 0;
          break;
      }
    }
    
    set({ vitals: newVitals, score: newScore });
  },
  
  completeLevel: () => {
    const { score, currentLevel, levels } = get();
    
    let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
    if (score.efficiency >= 90) grade = 'A';
    else if (score.efficiency >= 75) grade = 'B';
    else if (score.efficiency >= 60) grade = 'C';
    else if (score.efficiency >= 40) grade = 'D';
    
    const updatedLevels = levels.map(l => {
      if (l.id === currentLevel) {
        return { 
          ...l, 
          completed: true, 
          bestScore: Math.max(l.bestScore, score.efficiency) 
        };
      }
      if (l.id === currentLevel + 1) {
        return { ...l, unlocked: true };
      }
      return l;
    });
    
    set({
      gameState: 'level_complete',
      score: { ...score, grade },
      levels: updatedLevels
    });
  },
  
  gameOver: () => {
    const { score } = get();
    set({
      gameState: 'game_over',
      score: { ...score, grade: 'F', efficiency: 0, fellowshipGrade: 'needs_review' }
    });
  },
  
  updateTimer: () => {
    set((state) => ({
      score: { ...state.score, timeElapsed: state.score.timeElapsed + 1 }
    }));
  },
  
  resetGame: () => {
    set({
      gameState: 'menu',
      currentLevel: 1,
      levels: INITIAL_LEVELS,
      vitals: INITIAL_VITALS,
      score: INITIAL_SCORE,
      currentCollision: null,
      isCalibrationSampling: false,
      calibrationProgress: 0,
      calibrationStepComplete: false,
      endoscopeState: INITIAL_ENDOSCOPE
    });
  },
  
  unlockLevel: (levelId) => {
    set((state) => ({
      levels: state.levels.map(l => 
        l.id === levelId ? { ...l, unlocked: true } : l
      )
    }));
  },
  
  triggerIcaInjury: () => {
    set({ icaInjuryActive: true, bloodOpacity: 0.5 });
  },
  
  clearIcaInjury: () => set({ icaInjuryActive: false, bloodOpacity: 0 }),
  
  setInstrument: (instrument) => {
    const { currentLevel } = get();
    if (instrument === 'drill' && currentLevel !== 2) {
      return;
    }
    set({ currentInstrument: instrument });
  },
  
  startTutorial: () => set({ gameState: 'tutorial', tutorialStep: 0 }),
  
  nextTutorialStep: () => set((state) => ({ tutorialStep: state.tutorialStep + 1 })),
  
  prevTutorialStep: () => set((state) => ({ tutorialStep: Math.max(0, state.tutorialStep - 1) })),
  
  skipTutorial: () => set({ tutorialSkipped: true, gameState: 'menu' }),
  
  completeTutorial: () => {
    set({ tutorialSkipped: true, currentLevel: 1, gameState: 'level_briefing' });
  },
  
  startAnatomyLearning: () => set({ gameState: 'anatomy_learning' })
}));
