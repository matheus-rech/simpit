import { useState, useEffect, useCallback } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { X, Hand, CheckCircle2, Loader2, Keyboard, Camera } from 'lucide-react';

type CalibrationMode = 'wizard' | 'hotkey';

interface CalibrationStep {
  id: 'detection' | 'close' | 'far' | 'center';
  title: string;
  instruction: string;
  hotkey: string;
  distance: string;
}

const CALIBRATION_STEPS: CalibrationStep[] = [
  {
    id: 'detection',
    title: 'Hand Detection',
    instruction: 'Hold your hand up in front of the camera with fingers spread',
    hotkey: '',
    distance: ''
  },
  {
    id: 'close',
    title: 'Near Range (Z-Near)',
    instruction: 'Move your hand CLOSE to the camera (~20cm) and hold steady',
    hotkey: 'N',
    distance: '~20cm from camera'
  },
  {
    id: 'far',
    title: 'Far Range (Z-Far)',
    instruction: 'Move your hand FAR from the camera (~60cm) and hold steady',
    hotkey: 'F',
    distance: '~60cm from camera'
  },
  {
    id: 'center',
    title: 'Center Position (Neutral)',
    instruction: 'Place your hand in the CENTER of the frame at a comfortable distance',
    hotkey: 'C',
    distance: 'Centered in frame'
  }
];

export function CalibrationWizard() {
  const { 
    setGameState, 
    handMapper, 
    selectLevel,
    isCalibrationSampling,
    calibrationProgress,
    calibrationStepComplete,
    startCalibrationSampling,
    stopCalibrationSampling,
    resetCalibrationStep
  } = useNeuroSim();
  
  const [mode, setMode] = useState<CalibrationMode>('wizard');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [handDetected, setHandDetected] = useState(false);
  const [calibrationStatus, setCalibrationStatus] = useState({
    nearSet: false,
    farSet: false,
    centerSet: false,
    isCalibrated: false
  });

  const currentStep = CALIBRATION_STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === CALIBRATION_STEPS.length - 1;

  useEffect(() => {
    if (currentStepIndex === 0) {
      handMapper.startCalibration();
    }
  }, [currentStepIndex, handMapper]);

  useEffect(() => {
    const checkHand = setInterval(() => {
      setHandDetected(handMapper.hasHandDetected());
      setCalibrationStatus(handMapper.getCalibrationStatus());
    }, 100);
    return () => clearInterval(checkHand);
  }, [handMapper]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      
      if (mode === 'hotkey' || currentStepIndex > 0) {
        if (key === 'N') {
          e.preventDefault();
          if (handMapper.setNearInstant()) {
            setCalibrationStatus(handMapper.getCalibrationStatus());
          }
        } else if (key === 'F') {
          e.preventDefault();
          if (handMapper.setFarInstant()) {
            setCalibrationStatus(handMapper.getCalibrationStatus());
          }
        } else if (key === 'C') {
          e.preventDefault();
          if (handMapper.setCenterInstant()) {
            setCalibrationStatus(handMapper.getCalibrationStatus());
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, currentStepIndex, handMapper]);

  useEffect(() => {
    if (calibrationStatus.isCalibrated && mode === 'hotkey') {
      setTimeout(() => {
        setGameState('level_briefing');
        selectLevel(1);
      }, 500);
    }
  }, [calibrationStatus.isCalibrated, mode, setGameState, selectLevel]);

  useEffect(() => {
    if (calibrationStepComplete && isCalibrationSampling) {
      stopCalibrationSampling();
    }
  }, [calibrationStepComplete, isCalibrationSampling, stopCalibrationSampling]);
  
  // Reset calibration state when step index changes
  useEffect(() => {
    if (currentStepIndex > 0) {
      resetCalibrationStep();
    }
  }, [currentStepIndex, resetCalibrationStep]);

  const handleStartStep = useCallback(() => {
    if (currentStep.id === 'detection') {
      if (handDetected) {
        setCurrentStepIndex(1);
        handMapper.startCalibration();
        resetCalibrationStep();
      }
    } else {
      resetCalibrationStep();
      startCalibrationSampling();
    }
  }, [currentStep, handDetected, handMapper, startCalibrationSampling, resetCalibrationStep]);

  const handleNextStep = useCallback(() => {
    stopCalibrationSampling();
    resetCalibrationStep();
    if (isLastStep) {
      setGameState('level_briefing');
      selectLevel(1);
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  }, [isLastStep, setGameState, selectLevel, stopCalibrationSampling, resetCalibrationStep]);

  const handleSkip = useCallback(() => {
    stopCalibrationSampling();
    setGameState('level_briefing');
    selectLevel(1);
  }, [setGameState, selectLevel, stopCalibrationSampling]);

  const handleCancel = useCallback(() => {
    stopCalibrationSampling();
    handMapper.cancelCalibration();
    setGameState('menu');
  }, [handMapper, setGameState, stopCalibrationSampling]);

  if (mode === 'hotkey') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-6">
        <div className="glass-panel p-8 rounded-2xl max-w-2xl w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Manual Calibration</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCancel}
              className="text-slate-400 hover:text-white"
            >
              <X size={24} />
            </Button>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Camera className="text-cyan-400" size={24} />
              <span className={`text-lg font-medium ${handDetected ? 'text-green-400' : 'text-yellow-400'}`}>
                {handDetected ? 'Hand Detected' : 'Waiting for hand...'}
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              Position your hand and press the corresponding key to set each calibration point.
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
              calibrationStatus.nearSet 
                ? 'border-green-500 bg-green-500/10' 
                : 'border-slate-700 bg-slate-800/30'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                  calibrationStatus.nearSet ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}>
                  N
                </div>
                <div>
                  <div className="font-semibold text-white">Near Range (Z-Near)</div>
                  <div className="text-sm text-slate-400">Hand close to camera (~20cm)</div>
                </div>
              </div>
              {calibrationStatus.nearSet ? (
                <CheckCircle2 className="text-green-400" size={28} />
              ) : (
                <span className="text-slate-500">Press N</span>
              )}
            </div>

            <div className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
              calibrationStatus.farSet 
                ? 'border-green-500 bg-green-500/10' 
                : 'border-slate-700 bg-slate-800/30'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                  calibrationStatus.farSet ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}>
                  F
                </div>
                <div>
                  <div className="font-semibold text-white">Far Range (Z-Far)</div>
                  <div className="text-sm text-slate-400">Hand far from camera (~60cm)</div>
                </div>
              </div>
              {calibrationStatus.farSet ? (
                <CheckCircle2 className="text-green-400" size={28} />
              ) : (
                <span className="text-slate-500">Press F</span>
              )}
            </div>

            <div className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
              calibrationStatus.centerSet 
                ? 'border-green-500 bg-green-500/10' 
                : 'border-slate-700 bg-slate-800/30'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                  calibrationStatus.centerSet ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}>
                  C
                </div>
                <div>
                  <div className="font-semibold text-white">Center Position (Neutral)</div>
                  <div className="text-sm text-slate-400">Hand centered at comfortable distance</div>
                </div>
              </div>
              {calibrationStatus.centerSet ? (
                <CheckCircle2 className="text-green-400" size={28} />
              ) : (
                <span className="text-slate-500">Press C</span>
              )}
            </div>
          </div>

          {calibrationStatus.isCalibrated && (
            <div className="bg-green-500/20 border border-green-500 rounded-xl p-4 mb-6 text-center">
              <CheckCircle2 className="inline-block text-green-400 mb-2" size={32} />
              <div className="text-green-400 font-semibold">Calibration Complete!</div>
              <div className="text-green-300 text-sm">Starting simulation...</div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setMode('wizard')}
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              Switch to Wizard Mode
            </Button>
            <Button
              variant="outline"
              onClick={handleSkip}
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              Skip
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-6">
      <div className="glass-panel p-8 rounded-2xl max-w-lg w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Calibration Wizard</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCancel}
            className="text-slate-400 hover:text-white"
          >
            <X size={24} />
          </Button>
        </div>

        <div className="flex gap-2 mb-8">
          {CALIBRATION_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={`flex-1 h-1 rounded-full transition-all ${
                index < currentStepIndex
                  ? 'bg-green-500'
                  : index === currentStepIndex
                  ? 'bg-cyan-500'
                  : 'bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="text-center mb-8">
          <div className={`w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center transition-all ${
            calibrationStepComplete
              ? 'bg-green-500/20 text-green-400'
              : isCalibrationSampling
              ? 'bg-cyan-500/20 text-cyan-400 animate-pulse'
              : 'bg-slate-800 text-slate-400'
          }`}>
            {calibrationStepComplete ? (
              <CheckCircle2 size={48} />
            ) : isCalibrationSampling ? (
              <Loader2 size={48} className="animate-spin" />
            ) : (
              <Hand size={48} />
            )}
          </div>

          <h3 className="text-xl font-semibold text-white mb-2">
            {currentStep.title}
          </h3>
          <p className="text-slate-400 mb-2">
            {currentStep.instruction}
          </p>
          {currentStep.distance && (
            <p className="text-cyan-400 text-sm font-medium">
              {currentStep.distance}
            </p>
          )}
          {currentStep.hotkey && (
            <p className="text-yellow-400 text-xs mt-2">
              Or press <span className="font-bold">{currentStep.hotkey}</span> for instant capture
            </p>
          )}
        </div>

        {isCalibrationSampling && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Collecting samples ({Math.round(calibrationProgress * 0.3)} / 30)...</span>
              <span>{Math.round(calibrationProgress)}%</span>
            </div>
            <Progress value={calibrationProgress} className="h-2 bg-slate-700" />
          </div>
        )}

        <div className="flex gap-3">
          {!isCalibrationSampling && !calibrationStepComplete && (
            <Button
              onClick={handleStartStep}
              disabled={currentStep.id === 'detection' && !handDetected}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50"
            >
              {currentStep.id === 'detection' 
                ? (handDetected ? 'Hand Detected - Continue' : 'Waiting for hand...')
                : 'Start Sampling'
              }
            </Button>
          )}

          {calibrationStepComplete && (
            <Button
              onClick={handleNextStep}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {isLastStep ? 'Complete Calibration' : 'Next Step'}
            </Button>
          )}

          <Button
            variant="outline"
            onClick={() => setMode('hotkey')}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
            title="Switch to hotkey mode"
          >
            <Keyboard size={20} />
          </Button>

          <Button
            variant="outline"
            onClick={handleSkip}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Skip
          </Button>
        </div>
      </div>
    </div>
  );
}
