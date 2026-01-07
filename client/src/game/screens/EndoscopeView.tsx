import { useRef, useEffect, useCallback } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';

interface AnatomyDrawing {
  type: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  depth: number;
}

export function EndoscopeView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { endoscopeState, currentCollision, currentLevel, collisionDetector } = useNeuroSim();
  const animationRef = useRef<number>();

  const drawEndoscopeView = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const viewRadius = Math.min(width, height) * 0.45;

    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, viewRadius);
    gradient.addColorStop(0, '#2d1f3d');
    gradient.addColorStop(0.5, '#1a1a2e');
    gradient.addColorStop(1, '#0f0f1a');

    ctx.beginPath();
    ctx.arc(centerX, centerY, viewRadius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    const depth = endoscopeState.insertionDepth;
    const tipX = endoscopeState.tipPosition.x * 50 + centerX;
    const tipY = -endoscopeState.tipPosition.y * 50 + centerY;

    const anatomy = collisionDetector.getAnatomy();
    anatomy.forEach((structure) => {
      const depthDiff = Math.abs(structure.position.z + depth);
      if (depthDiff > 3) return;

      const opacity = Math.max(0.2, 1 - depthDiff / 3);
      const scale = 1 + (depth / 12) * 0.5;
      
      let structureX = structure.position.x * 80 * scale + centerX;
      let structureY = -structure.position.y * 80 * scale + centerY;
      const structureRadius = structure.radius * 60 * scale;

      let fillColor: string;
      let strokeColor: string;

      switch (structure.type) {
        case 'nasal_septum':
          fillColor = `rgba(255, 200, 180, ${opacity * 0.4})`;
          strokeColor = `rgba(255, 150, 130, ${opacity})`;
          break;
        case 'middle_turbinate':
        case 'inferior_turbinate':
          fillColor = `rgba(255, 180, 160, ${opacity * 0.5})`;
          strokeColor = `rgba(255, 120, 100, ${opacity})`;
          break;
        case 'carotid_artery':
          fillColor = `rgba(220, 50, 50, ${opacity * 0.6})`;
          strokeColor = `rgba(255, 0, 0, ${opacity})`;
          break;
        case 'optic_nerve':
          fillColor = `rgba(255, 255, 200, ${opacity * 0.5})`;
          strokeColor = `rgba(255, 255, 150, ${opacity})`;
          break;
        case 'sphenoid_ostium':
        case 'sphenoid_sinus':
          fillColor = `rgba(100, 100, 120, ${opacity * 0.3})`;
          strokeColor = `rgba(150, 150, 170, ${opacity * 0.5})`;
          break;
        case 'pituitary':
          fillColor = `rgba(255, 220, 200, ${opacity * 0.5})`;
          strokeColor = `rgba(255, 180, 160, ${opacity})`;
          break;
        default:
          fillColor = `rgba(255, 200, 180, ${opacity * 0.3})`;
          strokeColor = `rgba(255, 150, 130, ${opacity * 0.5})`;
      }

      ctx.beginPath();
      ctx.arc(structureX, structureY, structureRadius, 0, Math.PI * 2);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const crosshairSize = 15;
    ctx.strokeStyle = currentCollision ? '#ff4444' : '#00ffff';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(tipX - crosshairSize, tipY);
    ctx.lineTo(tipX + crosshairSize, tipY);
    ctx.moveTo(tipX, tipY - crosshairSize);
    ctx.lineTo(tipX, tipY + crosshairSize);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
    ctx.fillStyle = currentCollision ? '#ff4444' : '#00ffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, viewRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 20;
    ctx.stroke();

    ctx.fillStyle = '#00ffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Depth: ${depth.toFixed(1)} cm`, 20, 30);
    ctx.fillText(`Angle: ${endoscopeState.angle}°`, 20, 50);

    if (currentCollision) {
      ctx.fillStyle = currentCollision.isFatal ? '#ff0000' : '#ff8800';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(currentCollision.message, centerX, height - 40);
    }
  }, [endoscopeState, currentCollision, collisionDetector]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      drawEndoscopeView(ctx, canvas.width, canvas.height);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawEndoscopeView]);

  return (
    <div className={`relative w-full h-full rounded-xl overflow-hidden border-4 transition-all ${
      currentCollision 
        ? currentCollision.isFatal 
          ? 'border-red-500 animate-pulse' 
          : 'border-orange-500'
        : 'border-slate-700'
    }`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
      
      {currentCollision && (
        <div className={`absolute top-4 left-4 right-4 p-3 rounded-lg ${
          currentCollision.isFatal 
            ? 'bg-red-500/90' 
            : 'bg-orange-500/90'
        }`}>
          <p className="text-white font-bold text-center">
            {currentCollision.isFatal ? '⚠️ CRITICAL: ' : '⚠️ WARNING: '}
            {currentCollision.message}
          </p>
        </div>
      )}
    </div>
  );
}
