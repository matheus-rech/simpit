import { useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Play, Settings, Info, Brain, X, BookOpen } from 'lucide-react';
import { ReferenceLibrary } from '../components/ReferenceLibrary';

export function Menu() {
  const { setGameState, selectLevel } = useNeuroSim();
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showReferenceLibrary, setShowReferenceLibrary] = useState(false);

  const handleStartDemo = () => {
    selectLevel(1);
    setGameState('level_briefing');
  };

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
          onClick={handleStartDemo}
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
          onClick={() => setShowHowToPlay(true)}
        >
          <Info className="mr-2" size={20} />
          How to Play
        </Button>

        <Button
          variant="ghost"
          className="w-full h-12 text-slate-400 hover:text-white hover:bg-slate-800/50"
          onClick={() => setShowReferenceLibrary(true)}
        >
          <BookOpen className="mr-2" size={20} />
          Clinical References
        </Button>
      </div>

      <div className="mt-12 text-center">
        <p className="text-xs text-slate-600">
          For educational purposes only. Not for clinical use.
        </p>
      </div>

      {showHowToPlay && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">How to Play</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowHowToPlay(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </Button>
            </div>
            
            <div className="space-y-4 text-slate-300 text-sm">
              <div>
                <h3 className="font-semibold text-cyan-400 mb-2">Keyboard Controls</h3>
                <ul className="space-y-1">
                  <li><span className="text-white">W/A/S/D</span> - Move endoscope</li>
                  <li><span className="text-white">Q/E</span> - Advance/retract scope</li>
                  <li><span className="text-white">1/2/3/4</span> - Change scope angle</li>
                  <li><span className="text-white">ESC</span> - Pause game</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-cyan-400 mb-2">Hand Tracking</h3>
                <ul className="space-y-1">
                  <li>Move hand to control position</li>
                  <li>Pinch to advance/retract</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-cyan-400 mb-2">Objective</h3>
                <p>Navigate through the nasal cavity to reach the pituitary tumor while avoiding critical structures like the carotid arteries.</p>
              </div>
            </div>
            
            <Button
              onClick={() => setShowHowToPlay(false)}
              className="w-full mt-6 bg-gradient-to-r from-cyan-500 to-blue-600"
            >
              Got it!
            </Button>
          </div>
        </div>
      )}

      {showReferenceLibrary && (
        <ReferenceLibrary onClose={() => setShowReferenceLibrary(false)} />
      )}
    </div>
  );
}
