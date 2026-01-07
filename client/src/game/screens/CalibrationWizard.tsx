import { useState, useEffect, useCallback } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { X, Hand, CheckCircle2, Loader2 } from 'lucide-react';

interface CalibrationStep {
  id: string;
  title: string;
  instruction: string;
  icon: React.ReactNode;
}

const CALIBRATION_STEPS: CalibrationStep[] = [
  {
    id: 'detection',
    title: 'Hand Detection',
    instruction: 'Hold your hand up in front of the camera with fingers spread',
    icon: <Hand size={48} />
  },
  {
    id: 'close',
    title: 'Close Range',
    instruction: 'Move your hand close to the camera (about 30cm away)',
    icon: <Hand size={48} />
  },
  {
    id: 'far',
    title: 'Far Range',
    instruction: 'Move your hand away from the camera (about 60cm away)',
    icon: <Hand size={48} />
  },
  {
    id: 'center',
    title: 'Center Position',
    instruction: 'Place your hand in the center of the camera view',
    icon: <Hand size={48} />
  }
];

export function CalibrationWizard() {
  const { setGameState, handMapper } = useNeuroSim();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isDetecting, setIsDetecting] = useState(false);
  const [stepComplete, setStepComplete] = useState(false);

  const currentStep = CALIBRATION_STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === CALIBRATION_STEPS.length - 1;

  useEffect(() => {
    if (currentStepIndex === 0) {
      handMapper.startCalibration();
    }
  }, [currentStepIndex, handMapper]);

  useEffect(() => {
    if (!isDetecting) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 3;
        if (next >= 100) {
          setStepComplete(true);
          setIsDetecting(false);
          return 100;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isDetecting]);

  const handleStartStep = useCallback(() => {
    setIsDetecting(true);
    setProgress(0);
    setStepComplete(false);
  }, []);

  const handleNextStep = useCallback(() => {
    if (isLastStep) {
      setGameState('menu');
      setTimeout(() => {
        setGameState('level_briefing');
        useNeuroSim.getState().selectLevel(1);
      }, 100);
    } else {
      setCurrentStepIndex((prev) => prev + 1);
      setProgress(0);
      setStepComplete(false);
    }
  }, [isLastStep, setGameState]);

  const handleSkip = useCallback(() => {
    setGameState('menu');
    setTimeout(() => {
      setGameState('level_briefing');
      useNeuroSim.getState().selectLevel(1);
    }, 100);
  }, [setGameState]);

  const handleCancel = useCallback(() => {
    handMapper.cancelCalibration();
    setGameState('menu');
  }, [handMapper, setGameState]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-6">
      <div className="glass-panel p-8 rounded-2xl max-w-lg w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Calibration</h2>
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
            stepComplete
              ? 'bg-green-500/20 text-green-400'
              : isDetecting
              ? 'bg-cyan-500/20 text-cyan-400 animate-pulse'
              : 'bg-slate-800 text-slate-400'
          }`}>
            {stepComplete ? (
              <CheckCircle2 size={48} />
            ) : isDetecting ? (
              <Loader2 size={48} className="animate-spin" />
            ) : (
              currentStep.icon
            )}
          </div>

          <h3 className="text-xl font-semibold text-white mb-2">
            {currentStep.title}
          </h3>
          <p className="text-slate-400">
            {currentStep.instruction}
          </p>
        </div>

        {isDetecting && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Collecting samples...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-slate-700" />
          </div>
        )}

        <div className="flex gap-3">
          {!isDetecting && !stepComplete && (
            <Button
              onClick={handleStartStep}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            >
              Start
            </Button>
          )}

          {stepComplete && (
            <Button
              onClick={handleNextStep}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {isLastStep ? 'Complete' : 'Next Step'}
            </Button>
          )}

          <Button
            variant="outline"
            onClick={handleSkip}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Skip Calibration
          </Button>
        </div>
      </div>
    </div>
  );
}
