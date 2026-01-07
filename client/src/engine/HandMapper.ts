import { Vector3D } from './Vector3D';
import { HandInput } from './EndoscopePhysics';

export interface CalibrationData {
  closeRange: Vector3D;
  farRange: Vector3D;
  centerPosition: Vector3D;
  isCalibrated: boolean;
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

const THUMB_TIP = 4;
const INDEX_TIP = 8;
const MIDDLE_TIP = 12;
const WRIST = 0;

export class HandMapper {
  private calibrationData: CalibrationData;
  private samples: Vector3D[];
  private calibrationStep: 'idle' | 'close' | 'far' | 'center' | 'complete';

  constructor() {
    this.calibrationData = {
      closeRange: new Vector3D(0, 0, 0),
      farRange: new Vector3D(0, 0, 1),
      centerPosition: new Vector3D(0.5, 0.5, 0.5),
      isCalibrated: false
    };
    this.samples = [];
    this.calibrationStep = 'idle';
  }

  mapHandToInput(landmarks: HandLandmark[]): HandInput | null {
    if (!landmarks || landmarks.length < 21) {
      return null;
    }

    const wrist = landmarks[WRIST];
    const thumbTip = landmarks[THUMB_TIP];
    const indexTip = landmarks[INDEX_TIP];
    const middleTip = landmarks[MIDDLE_TIP];

    const pinchDistance = this.calculateDistance(thumbTip, indexTip);

    const handCenter = {
      x: (wrist.x + indexTip.x + middleTip.x) / 3,
      y: (wrist.y + indexTip.y + middleTip.y) / 3,
      z: (wrist.z + indexTip.z + middleTip.z) / 3
    };

    let mappedPosition: Vector3D;
    if (this.calibrationData.isCalibrated) {
      mappedPosition = this.applyCalibration(handCenter);
    } else {
      mappedPosition = new Vector3D(
        (handCenter.x - 0.5) * 2,
        (0.5 - handCenter.y) * 2,
        handCenter.z
      );
    }

    const dx = indexTip.x - wrist.x;
    const dy = indexTip.y - wrist.y;
    const rotation = Math.atan2(dy, dx);

    const confidence = this.calculateConfidence(landmarks);

    return {
      position: mappedPosition,
      rotation,
      pinchDistance,
      confidence
    };
  }

  private calculateDistance(a: HandLandmark, b: HandLandmark): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  private applyCalibration(position: { x: number; y: number; z: number }): Vector3D {
    const { closeRange, farRange, centerPosition } = this.calibrationData;

    const rangeX = farRange.x - closeRange.x || 1;
    const rangeY = farRange.y - closeRange.y || 1;
    const rangeZ = farRange.z - closeRange.z || 1;

    return new Vector3D(
      ((position.x - centerPosition.x) / rangeX) * 2,
      ((centerPosition.y - position.y) / rangeY) * 2,
      ((position.z - closeRange.z) / rangeZ)
    );
  }

  private calculateConfidence(landmarks: HandLandmark[]): number {
    let totalMovement = 0;
    for (let i = 1; i < landmarks.length; i++) {
      totalMovement += this.calculateDistance(landmarks[i], landmarks[i - 1]);
    }
    const stability = Math.max(0, 1 - totalMovement * 2);
    return Math.min(1, Math.max(0, stability + 0.5));
  }

  startCalibration(): void {
    this.calibrationStep = 'close';
    this.samples = [];
    this.calibrationData.isCalibrated = false;
  }

  addCalibrationSample(landmarks: HandLandmark[]): { step: string; progress: number; complete: boolean } {
    if (!landmarks || landmarks.length < 21) {
      return { step: this.calibrationStep, progress: 0, complete: false };
    }

    const wrist = landmarks[WRIST];
    this.samples.push(new Vector3D(wrist.x, wrist.y, wrist.z));

    const targetSamples = 30;
    const progress = Math.min(100, (this.samples.length / targetSamples) * 100);

    if (this.samples.length >= targetSamples) {
      const avgPosition = this.samples.reduce(
        (acc, s) => acc.add(s),
        new Vector3D()
      ).multiply(1 / this.samples.length);

      switch (this.calibrationStep) {
        case 'close':
          this.calibrationData.closeRange = avgPosition;
          this.calibrationStep = 'far';
          this.samples = [];
          break;
        case 'far':
          this.calibrationData.farRange = avgPosition;
          this.calibrationStep = 'center';
          this.samples = [];
          break;
        case 'center':
          this.calibrationData.centerPosition = avgPosition;
          this.calibrationData.isCalibrated = true;
          this.calibrationStep = 'complete';
          return { step: 'complete', progress: 100, complete: true };
      }
    }

    return { step: this.calibrationStep, progress, complete: false };
  }

  cancelCalibration(): void {
    this.calibrationStep = 'idle';
    this.samples = [];
  }

  isCalibrated(): boolean {
    return this.calibrationData.isCalibrated;
  }

  getCalibrationStep(): string {
    return this.calibrationStep;
  }

  reset(): void {
    this.calibrationData = {
      closeRange: new Vector3D(0, 0, 0),
      farRange: new Vector3D(0, 0, 1),
      centerPosition: new Vector3D(0.5, 0.5, 0.5),
      isCalibrated: false
    };
    this.samples = [];
    this.calibrationStep = 'idle';
  }
}
