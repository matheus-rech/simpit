import { HandLandmark } from './HandMapper';

export type SurgicalInstrument = 
  | 'endoscope'
  | 'doppler'
  | 'suction'
  | 'bipolar'
  | 'scissors'
  | 'dissector'
  | 'drill';

export type GestureType = 
  | 'none'
  | 'point'
  | 'open_palm'
  | 'fist'
  | 'two_finger_pinch'
  | 'pinch';

export interface GestureResult {
  gesture: GestureType;
  instrument: SurgicalInstrument;
  pinchStrength: number;
  confidence: number;
}

const WRIST = 0;
const THUMB_CMC = 1;
const THUMB_MCP = 2;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const INDEX_PIP = 6;
const INDEX_DIP = 7;
const INDEX_TIP = 8;
const MIDDLE_MCP = 9;
const MIDDLE_PIP = 10;
const MIDDLE_DIP = 11;
const MIDDLE_TIP = 12;
const RING_MCP = 13;
const RING_PIP = 14;
const RING_DIP = 15;
const RING_TIP = 16;
const PINKY_MCP = 17;
const PINKY_PIP = 18;
const PINKY_DIP = 19;
const PINKY_TIP = 20;

const PINCH_THRESHOLD = 0.08;
const TWO_FINGER_PINCH_THRESHOLD = 0.06;
const EXTENDED_THRESHOLD = 0.15;
const CURLED_THRESHOLD = 0.08;

export class GestureRecognizer {
  private lastGesture: GestureType = 'none';
  private gestureStability: number = 0;
  private readonly STABILITY_THRESHOLD = 3;

  private distance(a: HandLandmark, b: HandLandmark): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = (a.z || 0) - (b.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  private isFingerExtended(landmarks: HandLandmark[], tipIdx: number, pipIdx: number, mcpIdx: number): boolean {
    const tip = landmarks[tipIdx];
    const pip = landmarks[pipIdx];
    const mcp = landmarks[mcpIdx];
    const wrist = landmarks[WRIST];

    const tipToWrist = this.distance(tip, wrist);
    const mcpToWrist = this.distance(mcp, wrist);
    
    return tipToWrist > mcpToWrist * 1.2;
  }

  private isFingerCurled(landmarks: HandLandmark[], tipIdx: number, mcpIdx: number): boolean {
    const tip = landmarks[tipIdx];
    const mcp = landmarks[mcpIdx];
    const palm = landmarks[WRIST];
    
    const tipToPalm = this.distance(tip, palm);
    const mcpToPalm = this.distance(mcp, palm);
    
    return tipToPalm < mcpToPalm * 1.1;
  }

  private detectPointGesture(landmarks: HandLandmark[]): boolean {
    const indexExtended = this.isFingerExtended(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
    const middleCurled = this.isFingerCurled(landmarks, MIDDLE_TIP, MIDDLE_MCP);
    const ringCurled = this.isFingerCurled(landmarks, RING_TIP, RING_MCP);
    const pinkyCurled = this.isFingerCurled(landmarks, PINKY_TIP, PINKY_MCP);
    
    return indexExtended && middleCurled && ringCurled && pinkyCurled;
  }

  private detectOpenPalmGesture(landmarks: HandLandmark[]): boolean {
    const indexExtended = this.isFingerExtended(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
    const middleExtended = this.isFingerExtended(landmarks, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP);
    const ringExtended = this.isFingerExtended(landmarks, RING_TIP, RING_PIP, RING_MCP);
    const pinkyExtended = this.isFingerExtended(landmarks, PINKY_TIP, PINKY_PIP, PINKY_MCP);
    
    const fingersSpread = this.distance(landmarks[INDEX_TIP], landmarks[PINKY_TIP]) > 0.15;
    
    return indexExtended && middleExtended && ringExtended && pinkyExtended && fingersSpread;
  }

  private detectFistGesture(landmarks: HandLandmark[]): boolean {
    const indexCurled = this.isFingerCurled(landmarks, INDEX_TIP, INDEX_MCP);
    const middleCurled = this.isFingerCurled(landmarks, MIDDLE_TIP, MIDDLE_MCP);
    const ringCurled = this.isFingerCurled(landmarks, RING_TIP, RING_MCP);
    const pinkyCurled = this.isFingerCurled(landmarks, PINKY_TIP, PINKY_MCP);
    
    return indexCurled && middleCurled && ringCurled && pinkyCurled;
  }

  private detectTwoFingerPinch(landmarks: HandLandmark[]): { detected: boolean; strength: number } {
    const indexTip = landmarks[INDEX_TIP];
    const middleTip = landmarks[MIDDLE_TIP];
    
    const distance = this.distance(indexTip, middleTip);
    const detected = distance < TWO_FINGER_PINCH_THRESHOLD;
    
    const strength = detected ? Math.max(0, 1 - (distance / TWO_FINGER_PINCH_THRESHOLD)) : 0;
    
    return { detected, strength };
  }

  private detectSimplePinch(landmarks: HandLandmark[]): { detected: boolean; strength: number } {
    const thumbTip = landmarks[THUMB_TIP];
    const indexTip = landmarks[INDEX_TIP];
    
    const distance = this.distance(thumbTip, indexTip);
    const detected = distance < PINCH_THRESHOLD;
    
    const strength = detected ? Math.max(0, 1 - (distance / PINCH_THRESHOLD)) : 0;
    
    return { detected, strength };
  }

  recognize(landmarks: HandLandmark[]): GestureResult {
    if (!landmarks || landmarks.length < 21) {
      return {
        gesture: 'none',
        instrument: 'endoscope',
        pinchStrength: 0,
        confidence: 0
      };
    }

    let detectedGesture: GestureType = 'none';
    let pinchStrength = 0;
    let confidence = 0.8;

    const simplePinch = this.detectSimplePinch(landmarks);
    const twoFingerPinch = this.detectTwoFingerPinch(landmarks);

    if (this.detectFistGesture(landmarks)) {
      detectedGesture = 'fist';
      confidence = 0.9;
    } else if (this.detectOpenPalmGesture(landmarks)) {
      detectedGesture = 'open_palm';
      confidence = 0.85;
    } else if (this.detectPointGesture(landmarks)) {
      detectedGesture = 'point';
      confidence = 0.85;
    } else if (twoFingerPinch.detected) {
      detectedGesture = 'two_finger_pinch';
      pinchStrength = twoFingerPinch.strength;
      confidence = 0.8 + (twoFingerPinch.strength * 0.15);
    } else if (simplePinch.detected) {
      detectedGesture = 'pinch';
      pinchStrength = simplePinch.strength;
      confidence = 0.8 + (simplePinch.strength * 0.15);
    }

    if (detectedGesture === this.lastGesture) {
      this.gestureStability = Math.min(this.gestureStability + 1, this.STABILITY_THRESHOLD + 2);
    } else {
      this.gestureStability--;
      if (this.gestureStability <= 0) {
        this.lastGesture = detectedGesture;
        this.gestureStability = 1;
      }
    }

    const stableGesture = this.gestureStability >= this.STABILITY_THRESHOLD 
      ? this.lastGesture 
      : this.lastGesture;

    const instrument = this.mapGestureToInstrument(stableGesture);

    return {
      gesture: stableGesture,
      instrument,
      pinchStrength,
      confidence
    };
  }

  private mapGestureToInstrument(gesture: GestureType): SurgicalInstrument {
    switch (gesture) {
      case 'point':
        return 'doppler';
      case 'open_palm':
        return 'suction';
      case 'fist':
        return 'bipolar';
      case 'two_finger_pinch':
        return 'scissors';
      case 'pinch':
        return 'dissector';
      case 'none':
      default:
        return 'endoscope';
    }
  }

  getInstrumentInfo(instrument: SurgicalInstrument): {
    name: string;
    description: string;
    color: string;
    icon: string;
  } {
    const info: Record<SurgicalInstrument, { name: string; description: string; color: string; icon: string }> = {
      endoscope: {
        name: 'Endoscope',
        description: 'Camera navigation - default tool',
        color: '#00ffff',
        icon: '🔬'
      },
      doppler: {
        name: 'Micro-Doppler',
        description: 'Vascular detection probe',
        color: '#ff6b6b',
        icon: '📡'
      },
      suction: {
        name: 'Suction',
        description: 'Aspiration and fluid removal',
        color: '#4ecdc4',
        icon: '💨'
      },
      bipolar: {
        name: 'Bipolar Cautery',
        description: 'Hemostasis and coagulation',
        color: '#ffd93d',
        icon: '⚡'
      },
      scissors: {
        name: 'Micro-Scissors',
        description: 'Tissue cutting and dissection',
        color: '#c7f464',
        icon: '✂️'
      },
      dissector: {
        name: 'Dissector',
        description: 'Blunt tissue separation',
        color: '#a29bfe',
        icon: '🔧'
      },
      drill: {
        name: 'Bone Drill',
        description: 'Controlled bone removal',
        color: '#ff9f43',
        icon: '🔩'
      }
    };
    
    return info[instrument];
  }

  reset(): void {
    this.lastGesture = 'none';
    this.gestureStability = 0;
  }
}
