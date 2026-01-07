import { useState, useEffect, useRef } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Play, Pause, SkipBack, SkipForward, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProcedureReplayProps {
  onClose: () => void;
}

export function ProcedureReplay({ onClose }: ProcedureReplayProps) {
  const { replayFrames, isReplaying, replayIndex, startReplay, stopReplay, setReplayIndex } = useNeuroSim();
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    startReplay();
    return () => stopReplay();
  }, [startReplay, stopReplay]);
  
  useEffect(() => {
    if (!playing || replayIndex >= replayFrames.length - 1) {
      setPlaying(false);
      return;
    }
    
    const interval = setInterval(() => {
      setReplayIndex(replayIndex + 1);
    }, 100 / speed);
    
    return () => clearInterval(interval);
  }, [playing, replayIndex, replayFrames.length, speed, setReplayIndex]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || replayFrames.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, width, height);
    
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const y = (i / 10) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    if (replayFrames.length > 1) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      for (let i = 0; i < Math.min(replayIndex + 1, replayFrames.length); i++) {
        const frame = replayFrames[i];
        const x = (i / replayFrames.length) * width;
        const y = height - (frame.insertionDepth / 12) * height;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      
      for (let i = 0; i < Math.min(replayIndex + 1, replayFrames.length); i++) {
        const frame = replayFrames[i];
        if (frame.collision) {
          const x = (i / replayFrames.length) * width;
          const y = height - (frame.insertionDepth / 12) * height;
          
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      const currentFrame = replayFrames[replayIndex];
      if (currentFrame) {
        const x = (replayIndex / replayFrames.length) * width;
        const y = height - (currentFrame.insertionDepth / 12) * height;
        
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#0a0e27';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('0cm', 5, height - 5);
    ctx.fillText('12cm', 5, 15);
    ctx.fillText('Start', 5, height / 2);
    ctx.fillText('End', width - 25, height / 2);
  }, [replayIndex, replayFrames]);

  const currentFrame = replayFrames[replayIndex];
  const totalCollisions = replayFrames.filter(f => f.collision).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="glass-panel p-6 rounded-2xl max-w-2xl w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Procedure Replay</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </Button>
        </div>
        
        <div className="mb-4 rounded-lg overflow-hidden border border-slate-700">
          <canvas ref={canvasRef} width={600} height={200} className="w-full" />
        </div>
        
        <div className="flex items-center gap-4 mb-4">
          <input
            type="range"
            min={0}
            max={Math.max(0, replayFrames.length - 1)}
            value={replayIndex}
            onChange={(e) => {
              setPlaying(false);
              setReplayIndex(parseInt(e.target.value));
            }}
            className="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-slate-700"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setReplayIndex(0)}
              className="text-slate-400 hover:text-white"
            >
              <SkipBack size={20} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPlaying(!playing)}
              className="text-cyan-400 hover:text-white"
            >
              {playing ? <Pause size={24} /> : <Play size={24} />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setReplayIndex(replayFrames.length - 1)}
              className="text-slate-400 hover:text-white"
            >
              <SkipForward size={20} />
            </Button>
            <select
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="bg-slate-800 text-white px-2 py-1 rounded text-sm border border-slate-700"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={4}>4x</option>
            </select>
          </div>
          
          <div className="flex items-center gap-6 text-sm">
            <div className="text-slate-400">
              Frame: <span className="text-white">{replayIndex + 1} / {replayFrames.length}</span>
            </div>
            {currentFrame && (
              <>
                <div className="text-slate-400">
                  Depth: <span className="text-cyan-400">{currentFrame.insertionDepth.toFixed(1)}cm</span>
                </div>
                <div className="text-slate-400">
                  Angle: <span className="text-cyan-400">{currentFrame.scopeAngle}°</span>
                </div>
              </>
            )}
            <div className="flex items-center gap-1 text-slate-400">
              <AlertCircle size={14} className="text-red-400" />
              <span className="text-red-400">{totalCollisions}</span> collisions
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
