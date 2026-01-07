import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { EndoscopePhysics, EndoscopeState, HandInput } from '@/engine/EndoscopePhysics';
import { HandMapper } from '@/engine/HandMapper';
import { CollisionDetector, Collision } from '@/engine/CollisionDetector';
import { Vector3D } from '@/engine/Vector3D';
import { CoachingMessage } from '@/services/aiAttendingService';
import { MWCSMetrics, ScoringResult, FellowshipGrade, MetricsSummary } from '@/engine/metrics/MWCSMetrics';
import { GestureRecognizer, SurgicalInstrument, GestureType } from '@/engine/GestureRecognizer';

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

export interface LevelData {
  id: number;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  objectives: Objective[];
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
}

export interface Objective {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progress: number;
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
  scoringResult: ScoringResult | null;
}

export interface ReplayFrame {
  timestamp: number;
  tipPosition: { x: number; y: number; z: number };
  insertionDepth: number;
  scopeAngle: number;
  collision: boolean;
}

export interface TremorData {
  samples: number[];
  averageTremor: number;
  steadinessScore: number;
  isExcessive: boolean;
}

export interface NeuroSimState {
  gameState: GameState;
  currentLevel: number;
  levels: LevelData[];
  
  endoscopeState: EndoscopeState;
  scopeAngle: number;
  handConfidence: number;
  
  vitals: Vitals;
  score: GameScore;
  
  currentCollision: Collision | null;
  coachingMessages: CoachingMessage[];
  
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
  
  isCalibrationSampling: boolean;
  calibrationProgress: number;
  calibrationStepComplete: boolean;
  
  tutorialStep: number;
  tutorialSkipped: boolean;
  
  metrics: MWCSMetrics;
  metricsSummary: MetricsSummary | null;
  
  physics: EndoscopePhysics;
  handMapper: HandMapper;
  collisionDetector: CollisionDetector;
  gestureRecognizer: GestureRecognizer;
  
  setGameState: (state: GameState) => void;
  selectLevel: (levelId: number) => void;
  startLevel: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  exitToMenu: () => void;
  
  updateEndoscope: (handInput: HandInput) => void;
  setScopeAngle: (angle: number) => void;
  setHandConfidence: (confidence: number) => void;
  
  updateVitals: (collision: Collision | null) => void;
  addCoachingMessage: (message: CoachingMessage) => void;
  
  checkObjectives: () => void;
  completeLevel: () => void;
  gameOver: () => void;
  
  updateTimer: () => void;
  resetGame: () => void;
  unlockLevel: (levelId: number) => void;
  
  updateTremor: (velocity: number) => void;
  recordReplayFrame: () => void;
  startReplay: () => void;
  stopReplay: () => void;
  setReplayIndex: (index: number) => void;
  triggerIcaInjury: () => void;
  clearIcaInjury: () => void;
  markDopplerUsed: () => void;
  applyHemostasis: () => boolean;
  isBleedingActive: () => boolean;
  getMetricsSummary: () => MetricsSummary;
  
  updateGesture: (landmarks: any[]) => void;
  setInstrument: (instrument: SurgicalInstrument) => void;
  updateSuction: () => void;
  
  startCalibrationSampling: () => void;
  stopCalibrationSampling: () => void;
  resetCalibrationStep: () => void;
  addCalibrationSampleFromLandmarks: (landmarks: any[]) => { complete: boolean; progress: number; stepComplete: boolean };
  
  startTutorial: () => void;
  nextTutorialStep: () => void;
  prevTutorialStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  startAnatomyLearning: () => void;
}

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
    description: 'Identify the medial wall of the cavernous sinus and safely resect pituitary adenoma with cavernous sinus invasion. Critical landmark: carotid prominence.',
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
    description: 'Recognize and manage catastrophic ICA injury. Learn emergency hemostasis techniques and when to abort the procedure.',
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
    description: 'Use ICG fluorescence to verify complete tumor removal and confirm carotid artery integrity post-resection.',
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
  fellowshipGrade: 'fellowship',
  scoringResult: null
};

const INITIAL_TREMOR: TremorData = {
  samples: [],
  averageTremor: 0,
  steadinessScore: 100,
  isExcessive: false
};

export const useNeuroSim = create<NeuroSimState>()(
  subscribeWithSelector((set, get) => ({
    gameState: 'menu',
    currentLevel: 1,
    levels: INITIAL_LEVELS,
    
    endoscopeState: {
      tipPosition: new Vector3D(0, 0, 0),
      insertionDepth: 0,
      angle: 0,
      rotation: 0,
      velocity: new Vector3D(0, 0, 0)
    },
    scopeAngle: 0,
    handConfidence: 0,
    
    vitals: INITIAL_VITALS,
    score: INITIAL_SCORE,
    
    currentCollision: null,
    coachingMessages: [],
    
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
    
    metrics: new MWCSMetrics(),
    metricsSummary: null,
    
    physics: new EndoscopePhysics(),
    handMapper: new HandMapper(),
    collisionDetector: new CollisionDetector(1),
    gestureRecognizer: new GestureRecognizer(),
    
    setGameState: (state) => set({ gameState: state }),
    
    selectLevel: (levelId) => {
      const { levels, collisionDetector } = get();
      const level = levels.find(l => l.id === levelId);
      if (level && level.unlocked) {
        collisionDetector.setLevel(levelId);
        set({ 
          currentLevel: levelId,
          gameState: 'level_briefing'
        });
      }
    },
    
    startLevel: () => {
      const { physics, currentLevel, levels, metrics } = get();
      physics.reset();
      metrics.reset();
      
      const updatedLevels = levels.map(l => 
        l.id === currentLevel 
          ? { ...l, objectives: l.objectives.map(o => ({ ...o, completed: false, progress: o.id.includes('avoid') ? 100 : 0 })) }
          : l
      );
      
      set({ 
        gameState: 'playing',
        vitals: { ...INITIAL_VITALS },
        score: { ...INITIAL_SCORE },
        coachingMessages: [],
        currentCollision: null,
        levels: updatedLevels,
        tremorData: INITIAL_TREMOR,
        replayFrames: [],
        isReplaying: false,
        replayIndex: 0,
        icaInjuryActive: false,
        metricsSummary: null,
        currentInstrument: 'endoscope',
        currentGesture: 'none',
        pinchStrength: 0,
        bloodOpacity: 0,
        isSuctionActive: false,
        isCalibrationSampling: false,
        calibrationProgress: 0,
        calibrationStepComplete: false,
        endoscopeState: {
          tipPosition: new Vector3D(0, 0, 0),
          insertionDepth: 0,
          angle: 0,
          rotation: 0,
          velocity: new Vector3D(0, 0, 0)
        }
      });
      get().gestureRecognizer.reset();
    },
    
    pauseGame: () => set({ gameState: 'paused' }),
    resumeGame: () => set({ gameState: 'playing' }),
    
    exitToMenu: () => {
      const { physics } = get();
      physics.reset();
      set({ 
        gameState: 'menu',
        coachingMessages: [],
        currentCollision: null
      });
    },
    
    updateEndoscope: (handInput) => {
      const { physics, collisionDetector, gameState, metrics, score } = get();
      if (gameState !== 'playing') return;
      
      const newState = physics.update(handInput);
      const collision = collisionDetector.detectCollision(newState);
      
      set({ 
        endoscopeState: newState,
        currentCollision: collision,
        handConfidence: handInput.confidence
      });
      
      metrics.recordTick({
        tipPosition: newState.tipPosition,
        velocity: newState.velocity,
        insertionDepth: newState.insertionDepth,
        collision,
        deltaTime: 1 / 60,
        elapsedTime: score.timeElapsed
      });
      
      const velocity = newState.velocity.magnitude();
      get().updateTremor(velocity);
      get().recordReplayFrame();
      
      if (collision) {
        get().updateVitals(collision);
        
        if (collision.severity === 'moderate' || collision.severity === 'severe' || collision.severity === 'fatal' || collision.isFatal) {
          metrics.startBleed(collision.structure);
        }
        
        if (collision.isFatal) {
          get().triggerIcaInjury();
          setTimeout(() => get().gameOver(), 2000);
        }
      }
      
      get().checkObjectives();
    },
    
    setScopeAngle: (angle) => {
      const { physics } = get();
      physics.setScopeAngle(angle);
      set({ scopeAngle: angle });
    },
    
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
    
    addCoachingMessage: (message) => {
      set((state) => ({
        coachingMessages: [...state.coachingMessages, message]
      }));
    },
    
    checkObjectives: () => {
      const { endoscopeState, scopeAngle, score, currentLevel, levels } = get();
      const depth = endoscopeState.insertionDepth;
      
      const updatedLevels = levels.map(level => {
        if (level.id !== currentLevel) return level;
        
        const updatedObjectives = level.objectives.map(obj => {
          let newProgress = obj.progress;
          let newCompleted = obj.completed;
          
          switch (obj.id) {
            case 'reach_sphenoid':
            case 'enter_sinus':
            case 'access_tumor':
              newProgress = Math.min(100, (depth / 9) * 100);
              newCompleted = depth >= 9;
              break;
            case 'identify_ostium':
              if (scopeAngle === 30 && depth >= 5 && depth <= 8) {
                newProgress = 100;
                newCompleted = true;
              }
              break;
            case 'time_limit':
              newProgress = Math.max(0, 100 - (score.timeElapsed / 120) * 100);
              newCompleted = score.timeElapsed <= 120;
              break;
            case 'avoid_trauma':
            case 'avoid_carotid':
            case 'preserve_structures':
              newProgress = Math.max(0, 100 - score.collisions * 10);
              newCompleted = score.collisions === 0;
              break;
          }
          
          return { ...obj, progress: newProgress, completed: newCompleted };
        });
        
        return { ...level, objectives: updatedObjectives };
      });
      
      set({ levels: updatedLevels });
      
      const currentLevelData = updatedLevels.find(l => l.id === currentLevel);
      if (currentLevelData) {
        const mainObjectives = currentLevelData.objectives.filter(o => 
          !o.id.includes('avoid') && !o.id.includes('preserve') && !o.id.includes('maintain')
        );
        const allMainCompleted = mainObjectives.every(o => o.completed);
        
        if (allMainCompleted) {
          get().completeLevel();
        }
      }
    },
    
    completeLevel: () => {
      const { score, currentLevel, levels, metrics } = get();
      
      const scoringResult = metrics.calculateFinalScore({
        timeElapsed: score.timeElapsed,
        collisions: score.collisions,
        fatalCollisions: score.fatalCollisions
      });
      
      let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
      if (scoringResult.finalEfficiency >= 90) grade = 'A';
      else if (scoringResult.finalEfficiency >= 75) grade = 'B';
      else if (scoringResult.finalEfficiency >= 60) grade = 'C';
      else if (scoringResult.finalEfficiency >= 40) grade = 'D';
      
      const completedObjectives = levels
        .find(l => l.id === currentLevel)
        ?.objectives.filter(o => o.completed).length || 0;
      const totalObjectives = levels
        .find(l => l.id === currentLevel)
        ?.objectives.length || 1;
      
      const updatedLevels = levels.map(l => {
        if (l.id === currentLevel) {
          return { 
            ...l, 
            completed: true, 
            bestScore: Math.max(l.bestScore, scoringResult.finalEfficiency) 
          };
        }
        if (l.id === currentLevel + 1) {
          return { ...l, unlocked: true };
        }
        return l;
      });
      
      set({
        gameState: 'level_complete',
        score: {
          ...score,
          efficiency: scoringResult.finalEfficiency,
          objectiveProgress: (completedObjectives / totalObjectives) * 100,
          grade,
          fellowshipGrade: scoringResult.fellowshipGrade,
          scoringResult
        },
        metricsSummary: metrics.getSummary(),
        levels: updatedLevels
      });
    },
    
    gameOver: () => {
      const { score, metrics } = get();
      metrics.resolveBleed();
      set({
        gameState: 'game_over',
        score: { ...score, grade: 'F', efficiency: 0, fellowshipGrade: 'needs_review', scoringResult: null },
        metricsSummary: metrics.getSummary()
      });
    },
    
    updateTimer: () => {
      set((state) => ({
        score: { ...state.score, timeElapsed: state.score.timeElapsed + 1 }
      }));
    },
    
    resetGame: () => {
      const { physics, handMapper, metrics } = get();
      physics.reset();
      handMapper.reset();
      metrics.reset();
      
      set({
        gameState: 'menu',
        currentLevel: 1,
        levels: INITIAL_LEVELS,
        vitals: INITIAL_VITALS,
        score: INITIAL_SCORE,
        coachingMessages: [],
        currentCollision: null,
        metricsSummary: null,
        isCalibrationSampling: false,
        calibrationProgress: 0,
        calibrationStepComplete: false,
        endoscopeState: {
          tipPosition: new Vector3D(0, 0, 0),
          insertionDepth: 0,
          angle: 0,
          rotation: 0,
          velocity: new Vector3D(0, 0, 0)
        }
      });
    },
    
    unlockLevel: (levelId) => {
      set((state) => ({
        levels: state.levels.map(l => 
          l.id === levelId ? { ...l, unlocked: true } : l
        )
      }));
    },
    
    updateTremor: (velocity) => {
      const { tremorData, score } = get();
      const maxSamples = 60;
      const newSamples = [...tremorData.samples, velocity].slice(-maxSamples);
      const avgTremor = newSamples.reduce((a, b) => a + b, 0) / newSamples.length;
      const steadinessScore = Math.max(0, 100 - avgTremor * 200);
      const isExcessive = avgTremor > 0.3;
      
      set({
        tremorData: {
          samples: newSamples,
          averageTremor: avgTremor,
          steadinessScore,
          isExcessive
        },
        score: { ...score, steadiness: steadinessScore }
      });
    },
    
    recordReplayFrame: () => {
      const { endoscopeState, scopeAngle, currentCollision, replayFrames, score } = get();
      const frame: ReplayFrame = {
        timestamp: score.timeElapsed,
        tipPosition: {
          x: endoscopeState.tipPosition.x,
          y: endoscopeState.tipPosition.y,
          z: endoscopeState.tipPosition.z
        },
        insertionDepth: endoscopeState.insertionDepth,
        scopeAngle,
        collision: currentCollision !== null
      };
      set({ replayFrames: [...replayFrames, frame] });
    },
    
    startReplay: () => set({ isReplaying: true, replayIndex: 0 }),
    stopReplay: () => set({ isReplaying: false, replayIndex: 0 }),
    setReplayIndex: (index) => set({ replayIndex: index }),
    
    triggerIcaInjury: () => {
      set({ icaInjuryActive: true, bloodOpacity: 0.5 });
    },
    clearIcaInjury: () => set({ icaInjuryActive: false, bloodOpacity: 0 }),
    
    markDopplerUsed: () => {
      const { metrics } = get();
      metrics.markDopplerUsed();
    },
    
    applyHemostasis: () => {
      const { metrics } = get();
      return metrics.resolveBleed();
    },
    
    isBleedingActive: () => {
      const { metrics } = get();
      return metrics.isBleedingActive();
    },
    
    getMetricsSummary: () => {
      const { metrics } = get();
      return metrics.getSummary();
    },
    
    updateGesture: (landmarks: any[]) => {
      const { gestureRecognizer, currentInstrument, currentLevel } = get();
      const result = gestureRecognizer.recognize(landmarks);
      
      let instrument = result.instrument;
      if (instrument === 'drill' && currentLevel !== 2) {
        instrument = 'endoscope';
      }
      
      if (instrument === 'doppler' && currentInstrument !== 'doppler') {
        get().markDopplerUsed();
      }
      
      set({
        currentInstrument: instrument,
        currentGesture: result.gesture,
        pinchStrength: result.pinchStrength
      });
    },
    
    setInstrument: (instrument: SurgicalInstrument) => {
      const { currentLevel } = get();
      if (instrument === 'drill' && currentLevel !== 2) {
        return;
      }
      if (instrument === 'doppler') {
        get().markDopplerUsed();
      }
      set({ currentInstrument: instrument });
    },
    
    updateSuction: () => {
      const { currentInstrument, bloodOpacity, icaInjuryActive } = get();
      const isSuctioning = currentInstrument === 'suction';
      
      let newOpacity = bloodOpacity;
      
      if (icaInjuryActive && !isSuctioning) {
        newOpacity = Math.min(1, bloodOpacity + 0.02);
      } else if (isSuctioning && bloodOpacity > 0) {
        newOpacity = Math.max(0, bloodOpacity - 0.05);
      }
      
      set({ 
        isSuctionActive: isSuctioning,
        bloodOpacity: newOpacity
      });
    },
    
    startCalibrationSampling: () => {
      set({ 
        isCalibrationSampling: true, 
        calibrationProgress: 0,
        calibrationStepComplete: false
      });
    },
    
    stopCalibrationSampling: () => {
      set({ isCalibrationSampling: false });
    },
    
    resetCalibrationStep: () => {
      set({ 
        calibrationStepComplete: false,
        calibrationProgress: 0
      });
    },
    
    addCalibrationSampleFromLandmarks: (landmarks: any[]) => {
      const result = get().handMapper.addCalibrationSample(landmarks);
      const progress = result.progress;
      const stepComplete = result.stepComplete;
      
      set({ 
        calibrationProgress: progress,
        calibrationStepComplete: stepComplete
      });
      
      if (stepComplete) {
        set({ isCalibrationSampling: false });
      }
      
      return { complete: result.complete, progress, stepComplete };
    },
    
    startTutorial: () => set({ gameState: 'tutorial', tutorialStep: 0 }),
    
    nextTutorialStep: () => set((state) => ({ tutorialStep: state.tutorialStep + 1 })),
    
    prevTutorialStep: () => set((state) => ({ tutorialStep: Math.max(0, state.tutorialStep - 1) })),
    
    skipTutorial: () => set({ tutorialSkipped: true, gameState: 'menu' }),
    
    completeTutorial: () => {
      set({ tutorialSkipped: true, currentLevel: 1, gameState: 'level_briefing' });
    },
    
    startAnatomyLearning: () => set({ gameState: 'anatomy_learning' })
  }))
);
