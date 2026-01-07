import { Vector3D } from './Vector3D';

export interface EndoscopeState {
  tipPosition: Vector3D;
  insertionDepth: number;
  angle: number;
  rotation: number;
  velocity: Vector3D;
}

export interface HandInput {
  position: Vector3D;
  rotation: number;
  pinchDistance: number;
  confidence: number;
}

const MAX_DEPTH = 12;
const MIN_DEPTH = 0;
const DEPTH_SENSITIVITY = 0.15;
const POSITION_SENSITIVITY = 0.8;
const SMOOTHING_FACTOR = 0.3;

export class EndoscopePhysics {
  private currentState: EndoscopeState;
  private targetState: EndoscopeState;
  private lastUpdateTime: number;

  constructor() {
    this.currentState = {
      tipPosition: new Vector3D(0, 0, 0),
      insertionDepth: 0,
      angle: 0,
      rotation: 0,
      velocity: new Vector3D(0, 0, 0)
    };
    this.targetState = { ...this.currentState };
    this.lastUpdateTime = Date.now();
  }

  update(handInput: HandInput): EndoscopeState {
    const now = Date.now();
    const deltaTime = (now - this.lastUpdateTime) / 1000;
    this.lastUpdateTime = now;

    const depthChange = (0.5 - handInput.pinchDistance) * DEPTH_SENSITIVITY;
    let newDepth = this.currentState.insertionDepth + depthChange;
    newDepth = Math.max(MIN_DEPTH, Math.min(MAX_DEPTH, newDepth));

    const targetPosition = new Vector3D(
      handInput.position.x * POSITION_SENSITIVITY,
      handInput.position.y * POSITION_SENSITIVITY,
      -newDepth
    );

    this.targetState = {
      tipPosition: targetPosition,
      insertionDepth: newDepth,
      angle: this.currentState.angle,
      rotation: handInput.rotation,
      velocity: targetPosition.subtract(this.currentState.tipPosition).multiply(1 / Math.max(deltaTime, 0.016))
    };

    this.currentState = {
      tipPosition: Vector3D.lerp(this.currentState.tipPosition, this.targetState.tipPosition, SMOOTHING_FACTOR),
      insertionDepth: this.currentState.insertionDepth + (this.targetState.insertionDepth - this.currentState.insertionDepth) * SMOOTHING_FACTOR,
      angle: this.targetState.angle,
      rotation: this.currentState.rotation + (this.targetState.rotation - this.currentState.rotation) * SMOOTHING_FACTOR,
      velocity: this.targetState.velocity
    };

    return this.currentState;
  }

  setScopeAngle(angle: number): void {
    if ([0, 30, 45, 70].includes(angle)) {
      this.currentState.angle = angle;
      this.targetState.angle = angle;
    }
  }

  getState(): EndoscopeState {
    return { ...this.currentState };
  }

  reset(): void {
    this.currentState = {
      tipPosition: new Vector3D(0, 0, 0),
      insertionDepth: 0,
      angle: 0,
      rotation: 0,
      velocity: new Vector3D(0, 0, 0)
    };
    this.targetState = { ...this.currentState };
  }

  getInsertionDepthCm(): number {
    return this.currentState.insertionDepth;
  }

  getTremorLevel(): number {
    return this.currentState.velocity.magnitude();
  }
}
