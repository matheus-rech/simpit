import { useEffect, useRef, useCallback, useState } from 'react';
import { Hands, Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { HandInput } from '@/engine/EndoscopePhysics';
import { Vector3D } from '@/engine/Vector3D';

interface HandTrackerProps {
  onHandDetected?: (results: Results) => void;
  onConfidenceChange?: (confidence: number) => void;
  isCalibrating?: boolean;
  enabled?: boolean;
}

export function HandTracker({ 
  onHandDetected, 
  onConfidenceChange,
  isCalibrating = false,
  enabled = true 
}: HandTrackerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { updateEndoscope, handMapper, gameState, updateGesture, isCalibrationSampling, addCalibrationSampleFromLandmarks } = useNeuroSim();

  const processResults = useCallback((results: Results) => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      
      updateGesture(landmarks as any);
      
      if (isCalibrationSampling) {
        addCalibrationSampleFromLandmarks(landmarks as any);
      }
      
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 2;

      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [0, 9], [9, 10], [10, 11], [11, 12],
        [0, 13], [13, 14], [14, 15], [15, 16],
        [0, 17], [17, 18], [18, 19], [19, 20],
        [5, 9], [9, 13], [13, 17]
      ];

      connections.forEach(([start, end]) => {
        const startPoint = landmarks[start];
        const endPoint = landmarks[end];
        ctx.beginPath();
        ctx.moveTo(startPoint.x * canvasRef.current!.width, startPoint.y * canvasRef.current!.height);
        ctx.lineTo(endPoint.x * canvasRef.current!.width, endPoint.y * canvasRef.current!.height);
        ctx.stroke();
      });

      landmarks.forEach((landmark) => {
        ctx.beginPath();
        ctx.arc(
          landmark.x * canvasRef.current!.width,
          landmark.y * canvasRef.current!.height,
          4,
          0,
          2 * Math.PI
        );
        ctx.fillStyle = '#00ffff';
        ctx.fill();
      });

      const handInput = handMapper.mapHandToInput(landmarks as any);
      
      if (handInput) {
        onConfidenceChange?.(handInput.confidence);
        
        if (gameState === 'playing' && !isCalibrating) {
          updateEndoscope(handInput);
        }
      }

      onHandDetected?.(results);
    } else {
      onConfidenceChange?.(0);
    }
  }, [handMapper, updateEndoscope, gameState, isCalibrating, onHandDetected, onConfidenceChange, isCalibrationSampling, addCalibrationSampleFromLandmarks]);

  useEffect(() => {
    if (!enabled) return;

    const initializeHandTracking = async () => {
      try {
        const hands = new Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        hands.onResults(processResults);

        handsRef.current = hands;

        if (videoRef.current) {
          const camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (handsRef.current && videoRef.current) {
                await handsRef.current.send({ image: videoRef.current });
              }
            },
            width: 640,
            height: 480
          });

          cameraRef.current = camera;
          await camera.start();
          setIsInitialized(true);
        }
      } catch (err) {
        console.error('Failed to initialize hand tracking:', err);
        setError('Failed to access camera. Please ensure camera permissions are granted.');
      }
    };

    initializeHandTracking();

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
    };
  }, [enabled, processResults]);

  if (error) {
    return (
      <div className="glass-panel p-4 rounded-xl">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <video
        ref={videoRef}
        className="hidden"
        playsInline
      />
      <canvas
        ref={canvasRef}
        width={320}
        height={240}
        className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-900"
      />
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-lg">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-slate-400">Initializing camera...</p>
          </div>
        </div>
      )}
    </div>
  );
}
