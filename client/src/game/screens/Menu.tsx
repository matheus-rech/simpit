import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Play, Settings, Info, Brain } from 'lucide-react';

export function Menu() {
  const setGameState = useNeuroSim((state) => state.setGameState);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-4">
      <div className="text-center mb-12 animate-fade-in">
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Brain size={48} className="text-white" />
          </div>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
          Neuro<span className="text-cyan-400">Sim</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-md mx-auto">
          Transsphenoidal Pituitary Surgery Simulator
        </p>
        <p className="text-sm text-slate-500 mt-2">
          A training tool for neurosurgery residents
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button
          onClick={() => setGameState('calibrating')}
          className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30 transition-all hover:shadow-cyan-500/50"
        >
          <Play className="mr-2" size={24} />
          Start Training
        </Button>

        <Button
          variant="outline"
          className="w-full h-12 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          onClick={() => setGameState('calibrating')}
        >
          <Settings className="mr-2" size={20} />
          Calibrate Hand Tracking
        </Button>

        <Button
          variant="ghost"
          className="w-full h-12 text-slate-400 hover:text-white hover:bg-slate-800/50"
        >
          <Info className="mr-2" size={20} />
          How to Play
        </Button>
      </div>

      <div className="mt-16 text-center">
        <p className="text-xs text-slate-600">
          For educational purposes only. Not for clinical use.
        </p>
        <p className="text-xs text-slate-600 mt-1">
          Requires webcam for hand tracking
        </p>
      </div>
    </div>
  );
}
