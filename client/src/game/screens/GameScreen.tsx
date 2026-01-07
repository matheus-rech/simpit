import { useEffect, useCallback, useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { EndoscopeView3D } from './EndoscopeView3D';
import { VitalsMonitor } from '../components/VitalsMonitor';
import { ScopeControls } from '../components/ScopeControls';
import { AttendingSurgeon } from '../components/AttendingSurgeon';
import { ObjectivePanel } from '../components/ObjectivePanel';
import { HandTracker } from '../components/HandTracker';
import { InstrumentIndicator } from '../components/InstrumentIndicator';
import { KeyboardGameControls, ControlsHelp } from '../components/KeyboardControls';
import { SteadinessIndicator } from '../components/SteadinessIndicator';
import { IcaInjuryOverlay } from '../components/IcaInjuryOverlay';
import { PauseOverlay } from './PauseOverlay';
import { aiAttendingService } from '@/services/aiAttendingService';
import { audioService } from '@/services/audioService';
import { Pause, Volume2, VolumeX, Keyboard, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function GameScreen() {
  const { 
    gameState, 
    pauseGame, 
    updateTimer,
    updateSuction,
    score, 
    endoscopeState,
    currentCollision,
    handConfidence,
    addCoachingMessage
  } = useNeuroSim();
  
  const [isMuted, setIsMuted] = useState(false);
  const [useKeyboard, setUseKeyboard] = useState(true);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      updateTimer();
    }, 1000);
    
    const suctionInterval = setInterval(() => {
      updateSuction();
    }, 50);

    return () => {
      clearInterval(timer);
      clearInterval(suctionInterval);
    };
  }, [gameState, updateTimer, updateSuction]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const coachingInterval = setInterval(async () => {
      const state = useNeuroSim.getState();
      const currentLevelData = state.levels.find(l => l.id === state.currentLevel);
      const currentObjective = currentLevelData?.objectives.find(o => !o.completed)?.id || 'complete_procedure';
      
      const context = {
        depth: state.endoscopeState.insertionDepth,
        scopeAngle: state.scopeAngle,
        vitals: state.vitals,
        currentObjective,
        collisionType: state.currentCollision?.structure || null,
        collisionSeverity: state.currentCollision?.severity || null,
        levelId: state.currentLevel,
        timeElapsed: state.score.timeElapsed
      };

      const message = await aiAttendingService.getCoaching(context);
      if (message) {
        addCoachingMessage(message);
      }
    }, 5000);

    return () => clearInterval(coachingInterval);
  }, [gameState, addCoachingMessage]);

  useEffect(() => {
    if (currentCollision) {
      audioService.play('collision', currentCollision.isFatal ? 1.0 : 0.5);
    }
  }, [currentCollision?.structure]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && gameState === 'playing') {
      pauseGame();
    }
  }, [gameState, pauseGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const toggleMute = () => {
    const newMuted = audioService.toggleMute();
    setIsMuted(newMuted);
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      {useKeyboard && <KeyboardGameControls />}
      <div className="h-screen flex flex-col lg:flex-row gap-4 p-4">
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-cyan-400">NeuroSim</h1>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setUseKeyboard(!useKeyboard)}
                className={`text-xs ${useKeyboard ? 'text-cyan-400' : 'text-slate-400'} hover:text-white`}
              >
                {useKeyboard ? <Keyboard size={16} className="mr-1" /> : <Video size={16} className="mr-1" />}
                {useKeyboard ? 'Keyboard' : 'Camera'}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="text-slate-400 hover:text-white"
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={pauseGame}
                className="text-slate-400 hover:text-white"
              >
                <Pause size={20} />
              </Button>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <EndoscopeView3D />
          </div>

          {!useKeyboard && (
            <div className="lg:hidden">
              <HandTracker enabled={true} />
            </div>
          )}
        </div>

        <div className="lg:w-80 xl:w-96 flex flex-col gap-4 overflow-y-auto">
          <VitalsMonitor />
          <InstrumentIndicator />
          <SteadinessIndicator />
          <ScopeControls />
          <ObjectivePanel />
          <AttendingSurgeon />
          
          {useKeyboard ? (
            <ControlsHelp />
          ) : (
            <div className="hidden lg:block">
              <div className="glass-panel p-4 rounded-xl">
                <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">
                  Hand Tracking
                </h3>
                <HandTracker enabled={true} />
              </div>
            </div>
          )}
        </div>
      </div>

      {gameState === 'paused' && <PauseOverlay />}
      <IcaInjuryOverlay />
    </div>
  );
}
