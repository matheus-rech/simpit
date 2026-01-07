import { useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Play, Settings, Info, Brain, X, BookOpen, HelpCircle, Microscope } from 'lucide-react';
import { ReferenceLibrary } from '../components/ReferenceLibrary';

export function Menu() {
  const { setGameState, selectLevel, startTutorial, startAnatomyLearning } = useNeuroSim();
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showReferenceLibrary, setShowReferenceLibrary] = useState(false);

  const handleStartDemo = () => {
    selectLevel(1);
    setGameState('level_briefing');
  };

  return (
    <div className="h-screen overflow-y-auto flex flex-col items-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-3">
      <div className="text-center mb-4 animate-fade-in">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Brain size={28} className="text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-1">
          Neuro<span className="text-cyan-400">Sim</span>
        </h1>
        <p className="text-sm text-slate-400">
          Pituitary Surgery Simulator
        </p>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        <Button
          onClick={handleStartDemo}
          className="w-full h-11 text-base bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30 transition-all hover:shadow-cyan-500/50"
        >
          <Play className="mr-2" size={20} />
          Start Training
        </Button>

        <Button
          variant="outline"
          className="w-full h-9 text-sm border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          onClick={() => setGameState('calibrating')}
        >
          <Settings className="mr-2" size={16} />
          Calibrate Hand Tracking
        </Button>

        <Button
          variant="outline"
          className="w-full h-9 text-sm border-cyan-600/50 text-cyan-400 hover:bg-cyan-900/30 hover:text-cyan-300"
          onClick={startTutorial}
        >
          <HelpCircle className="mr-2" size={16} />
          How It Works
        </Button>

        <Button
          variant="outline"
          className="w-full h-9 text-sm border-purple-600/50 text-purple-400 hover:bg-purple-900/30 hover:text-purple-300"
          onClick={startAnatomyLearning}
        >
          <Microscope className="mr-2" size={16} />
          3D Anatomy Learning
        </Button>

        <Button
          variant="ghost"
          className="w-full h-9 text-sm text-slate-400 hover:text-white hover:bg-slate-800/50"
          onClick={() => setShowHowToPlay(true)}
        >
          <Info className="mr-2" size={16} />
          Quick Controls
        </Button>

        <Button
          variant="ghost"
          className="w-full h-9 text-sm text-slate-400 hover:text-white hover:bg-slate-800/50"
          onClick={() => setShowReferenceLibrary(true)}
        >
          <BookOpen className="mr-2" size={16} />
          Clinical References
        </Button>
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs text-slate-600">
          For educational purposes only.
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
