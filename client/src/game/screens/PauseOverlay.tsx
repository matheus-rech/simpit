import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Play, Home, RotateCcw, Settings } from 'lucide-react';

export function PauseOverlay() {
  const { resumeGame, exitToMenu, startLevel } = useNeuroSim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="glass-panel p-8 rounded-2xl max-w-md w-full mx-4 animate-fade-in">
        <h2 className="text-3xl font-bold text-white text-center mb-2">
          Paused
        </h2>
        <p className="text-slate-400 text-center mb-8">
          Procedure is on hold
        </p>

        <div className="space-y-3">
          <Button
            onClick={resumeGame}
            className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
          >
            <Play className="mr-2" size={24} />
            Resume Procedure
          </Button>

          <Button
            variant="outline"
            onClick={startLevel}
            className="w-full h-12 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="mr-2" size={20} />
            Restart Level
          </Button>

          <Button
            variant="ghost"
            onClick={exitToMenu}
            className="w-full h-12 text-slate-400 hover:text-white hover:bg-slate-800/50"
          >
            <Home className="mr-2" size={20} />
            Exit to Menu
          </Button>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700">
          <p className="text-xs text-slate-500 text-center">
            Press ESC to resume
          </p>
        </div>
      </div>
    </div>
  );
}
