import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, X, Play, Crosshair, AlertTriangle, Layers, CheckCircle } from 'lucide-react';
import drJpAvatar from '@/assets/generated_images/dr_jp_stylized_avatar_portrait.png';

const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to NeuroSim',
    content: `Hello! I'm Dr. JP, your skull base surgery instructor. I'll guide you through this transsphenoidal pituitary surgery simulator. Let's explore the virtual operating room together.`,
    icon: null
  },
  {
    id: 'instruments',
    title: 'Surgical Instruments',
    content: `You have 7 instruments at your disposal. Each can be selected using keyboard shortcuts (F1-F7) or hand gestures. Let me introduce them:`,
    icon: <Crosshair className="text-cyan-400" size={24} />,
    instruments: [
      { name: 'Endoscope', key: 'F1', gesture: 'Neutral hand', desc: 'Your primary visualization tool - navigate through the nasal cavity' },
      { name: 'Micro-Doppler', key: 'F2', gesture: 'Point (index finger)', desc: 'Detect blood flow in vessels - essential before cutting' },
      { name: 'Suction', key: 'F3', gesture: 'Open palm', desc: 'Clear blood and fluids from the surgical field' },
      { name: 'Bipolar Cautery', key: 'F4', gesture: 'Fist', desc: 'Coagulate bleeding vessels to control hemorrhage' },
      { name: 'Micro-Scissors', key: 'F5', gesture: 'Two-finger pinch', desc: 'Precise cutting of tissue and dura' },
      { name: 'Dissector', key: 'F6', gesture: 'Pinch', desc: 'Separate tumor from surrounding structures' },
      { name: 'Bone Drill', key: 'F7', gesture: 'Level 2 only', desc: 'Remove bone during sphenoidotomy (Level 2)' }
    ]
  },
  {
    id: 'levels',
    title: 'Training Levels',
    content: `The training consists of 5 progressive levels, each teaching critical skills:`,
    icon: <Layers className="text-cyan-400" size={24} />,
    levels: [
      { num: 1, name: 'Nasal Navigation', desc: 'Learn to navigate the endoscope through nasal passages', difficulty: 'Beginner' },
      { num: 2, name: 'Sphenoidotomy', desc: 'Use the drill to access the sphenoid sinus', difficulty: 'Intermediate' },
      { num: 3, name: 'Medial Wall Resection', desc: 'Carefully remove the medial wall of the cavernous sinus', difficulty: 'Advanced' },
      { num: 4, name: 'ICA Injury Management', desc: 'Handle internal carotid artery bleeding emergencies', difficulty: 'Expert' },
      { num: 5, name: 'ICG Verification', desc: 'Verify tumor removal with indocyanine green imaging', difficulty: 'Expert' }
    ]
  },
  {
    id: 'dangers',
    title: 'Critical Structures',
    content: `During surgery, you must avoid these vital structures. Contact can be catastrophic:`,
    icon: <AlertTriangle className="text-red-400" size={24} />,
    dangers: [
      { name: 'Internal Carotid Arteries (ICA)', desc: 'Injury causes massive bleeding - procedure ends immediately', color: 'red' },
      { name: 'Optic Nerves (CN II)', desc: 'Damage causes permanent vision loss', color: 'orange' },
      { name: 'Cavernous Sinus', desc: 'Contains cranial nerves III, IV, V1, V2, VI - injury affects eye movement', color: 'yellow' }
    ]
  },
  {
    id: 'controls',
    title: 'Controls & Navigation',
    content: `Master these controls to navigate effectively:`,
    icon: <Crosshair className="text-cyan-400" size={24} />,
    controls: [
      { keys: 'W / A / S / D', action: 'Move endoscope up/left/down/right' },
      { keys: 'Q / E', action: 'Advance / Retract the scope' },
      { keys: '1 / 2 / 3 / 4', action: 'Change scope angle (0° / 30° / 45° / 70°)' },
      { keys: 'F1 - F7', action: 'Select surgical instruments' },
      { keys: 'ESC', action: 'Pause the simulation' }
    ]
  },
  {
    id: 'ready',
    title: 'Ready to Begin',
    content: `Excellent! You now understand the basics. Remember: use the Micro-Doppler before cutting near vessels, keep suction ready for bleeding, and always respect the carotid arteries. Good luck, resident!`,
    icon: <CheckCircle className="text-green-400" size={24} />
  }
];

function InstrumentCard({ instrument }: { instrument: { name: string; key: string; gesture: string; desc: string } }) {
  return (
    <div className="flex items-start gap-3 p-2 rounded-lg bg-slate-800/50 border border-slate-700">
      <div className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs font-mono">{instrument.key}</div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white text-sm">{instrument.name}</span>
          <span className="text-xs text-slate-500">({instrument.gesture})</span>
        </div>
        <p className="text-xs text-slate-400">{instrument.desc}</p>
      </div>
    </div>
  );
}

function LevelCard({ level }: { level: { num: number; name: string; desc: string; difficulty: string } }) {
  const diffColors: Record<string, string> = {
    'Beginner': 'text-green-400 border-green-400/30',
    'Intermediate': 'text-yellow-400 border-yellow-400/30',
    'Advanced': 'text-orange-400 border-orange-400/30',
    'Expert': 'text-red-400 border-red-400/30'
  };
  return (
    <div className="flex items-start gap-3 p-2 rounded-lg bg-slate-800/50 border border-slate-700">
      <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm">{level.num}</div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white text-sm">{level.name}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded border ${diffColors[level.difficulty]}`}>{level.difficulty}</span>
        </div>
        <p className="text-xs text-slate-400">{level.desc}</p>
      </div>
    </div>
  );
}

function DangerCard({ danger }: { danger: { name: string; desc: string; color: string } }) {
  const colors: Record<string, string> = {
    'red': 'border-red-500/50 bg-red-500/10',
    'orange': 'border-orange-500/50 bg-orange-500/10',
    'yellow': 'border-yellow-500/50 bg-yellow-500/10'
  };
  return (
    <div className={`p-2 rounded-lg border ${colors[danger.color]}`}>
      <h4 className="font-medium text-white text-sm">{danger.name}</h4>
      <p className="text-xs text-slate-300">{danger.desc}</p>
    </div>
  );
}

function ControlRow({ control }: { control: { keys: string; action: string } }) {
  return (
    <div className="flex items-center gap-3">
      <div className="bg-slate-700 px-2 py-1 rounded text-xs font-mono text-cyan-400 min-w-[80px] text-center">{control.keys}</div>
      <span className="text-sm text-slate-300">{control.action}</span>
    </div>
  );
}

export function TutorialScreen() {
  const { tutorialStep, nextTutorialStep, prevTutorialStep, skipTutorial, completeTutorial } = useNeuroSim();
  
  const step = TUTORIAL_STEPS[tutorialStep] || TUTORIAL_STEPS[0];
  const isFirstStep = tutorialStep === 0;
  const isLastStep = tutorialStep === TUTORIAL_STEPS.length - 1;
  
  return (
    <div className="h-screen overflow-y-auto bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-3">
      <div className="glass-panel p-4 rounded-xl max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img 
              src={drJpAvatar} 
              alt="Dr. JP" 
              className="w-12 h-12 rounded-full border-2 border-cyan-500 shadow-lg shadow-cyan-500/30"
            />
            <div>
              <h3 className="text-sm font-semibold text-white">Dr. JP</h3>
              <p className="text-xs text-slate-400">Skull Base Surgeon</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={skipTutorial}
            className="text-slate-400 hover:text-white"
          >
            <X size={18} />
            <span className="ml-1 text-xs">Skip</span>
          </Button>
        </div>
        
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            {step.icon}
            <h2 className="text-lg font-bold text-white">{step.title}</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{step.content}</p>
        </div>
        
        {'instruments' in step && step.instruments && (
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {step.instruments.map((inst) => (
              <InstrumentCard key={inst.name} instrument={inst} />
            ))}
          </div>
        )}
        
        {'levels' in step && step.levels && (
          <div className="space-y-2 mb-4">
            {step.levels.map((lvl) => (
              <LevelCard key={lvl.num} level={lvl} />
            ))}
          </div>
        )}
        
        {'dangers' in step && step.dangers && (
          <div className="space-y-2 mb-4">
            {step.dangers.map((d) => (
              <DangerCard key={d.name} danger={d} />
            ))}
          </div>
        )}
        
        {'controls' in step && step.controls && (
          <div className="space-y-2 mb-4">
            {step.controls.map((c) => (
              <ControlRow key={c.keys} control={c} />
            ))}
          </div>
        )}
        
        <div className="flex items-center justify-between pt-3 border-t border-slate-700">
          <div className="flex gap-1">
            {TUTORIAL_STEPS.map((_, idx) => (
              <div 
                key={idx} 
                className={`w-2 h-2 rounded-full transition-all ${idx === tutorialStep ? 'bg-cyan-400 w-4' : 'bg-slate-600'}`}
              />
            ))}
          </div>
          
          <div className="flex gap-2">
            {!isFirstStep && (
              <Button
                variant="outline"
                size="sm"
                onClick={prevTutorialStep}
                className="h-9 border-slate-600 text-slate-300"
              >
                <ChevronLeft size={16} />
                Back
              </Button>
            )}
            
            {isLastStep ? (
              <Button
                size="sm"
                onClick={completeTutorial}
                className="h-9 bg-gradient-to-r from-cyan-500 to-blue-600"
              >
                <Play size={16} className="mr-1" />
                Start Training
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={nextTutorialStep}
                className="h-9 bg-gradient-to-r from-cyan-500 to-blue-600"
              >
                Next
                <ChevronRight size={16} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
