import { Vector3D } from '../Vector3D';
import { Collision } from '../CollisionDetector';

export interface HeatmapSample {
  position: { x: number; y: number; z: number };
  danger: number;
  timestamp: number;
}

export interface MetricsSummary {
  timeNearICA: number;
  wallStressIntegral: number;
  bleedingControlLatency: number | null;
  dopplerUsed: boolean;
  totalCollisions: number;
  fatalCollisions: number;
  heatmapSamples: HeatmapSample[];
}

export type FellowshipGrade = 'fellowship' | 'competent' | 'needs_review';

export interface ScoringResult {
  baseEfficiency: number;
  collisionPenalty: number;
  fatalPenalty: number;
  timeBonus: number;
  mucosalBonus: number;
  finalEfficiency: number;
  fellowshipGrade: FellowshipGrade;
  gradeLabel: string;
  gradeDescription: string;
}

const ICA_POSITIONS = {
  left: { x: -0.9, y: 0, z: -9 },
  right: { x: 0.9, y: 0, z: -9 }
};

const CN_VI_POSITIONS = {
  left: { x: -0.65, y: 0, z: -9.2 },
  right: { x: 0.65, y: 0, z: -9.2 }
};

const PROXIMITY_THRESHOLD_ICA = 1.0;
const PROXIMITY_THRESHOLD_CNVI = 0.5;
const MAX_HEATMAP_SAMPLES = 500;

export class MWCSMetrics {
  private _timeNearICA: number = 0;
  private _wallStressIntegral: number = 0;
  private _bleedingStartTime: number | null = null;
  private _bleedingControlLatency: number | null = null;
  private _dopplerUsed: boolean = false;
  private _dopplerUsedBeforeICA: boolean = false;
  private _hasApproachedICA: boolean = false;
  private _heatmapSamples: HeatmapSample[] = [];
  private _totalCollisions: number = 0;
  private _fatalCollisions: number = 0;
  private _peakStress: number = 0;
  private _highResTime: number = 0;

  reset(): void {
    this._timeNearICA = 0;
    this._wallStressIntegral = 0;
    this._bleedingStartTime = null;
    this._bleedingControlLatency = null;
    this._dopplerUsed = false;
    this._dopplerUsedBeforeICA = false;
    this._hasApproachedICA = false;
    this._heatmapSamples = [];
    this._totalCollisions = 0;
    this._fatalCollisions = 0;
    this._peakStress = 0;
    this._highResTime = 0;
  }

  recordTick(params: {
    tipPosition: Vector3D;
    velocity: Vector3D;
    insertionDepth: number;
    collision: Collision | null;
    deltaTime: number;
    elapsedTime: number;
  }): void {
    const { tipPosition, velocity, insertionDepth, collision, deltaTime, elapsedTime } = params;
    
    this._highResTime += deltaTime;

    const distToLeftICA = this.distance3D(tipPosition, ICA_POSITIONS.left);
    const distToRightICA = this.distance3D(tipPosition, ICA_POSITIONS.right);
    const minICADist = Math.min(distToLeftICA, distToRightICA);

    const distToLeftCNVI = this.distance3D(tipPosition, CN_VI_POSITIONS.left);
    const distToRightCNVI = this.distance3D(tipPosition, CN_VI_POSITIONS.right);
    const minCNVIDist = Math.min(distToLeftCNVI, distToRightCNVI);

    if (minICADist < PROXIMITY_THRESHOLD_ICA) {
      this._timeNearICA += deltaTime;
      
      if (!this._hasApproachedICA) {
        this._hasApproachedICA = true;
        if (this._dopplerUsed) {
          this._dopplerUsedBeforeICA = true;
        }
      }
    }

    if (collision && (collision.severity === 'moderate' || collision.severity === 'severe')) {
      const stress = velocity.magnitude() * this.getSeverityMultiplier(collision.severity);
      this._wallStressIntegral += stress * deltaTime;
      this._peakStress = Math.max(this._peakStress, stress);
    }

    if (collision) {
      this._totalCollisions++;
      if (collision.isFatal) {
        this._fatalCollisions++;
      }
    }

    const dangerLevel = this.calculateDangerLevel(minICADist, minCNVIDist, insertionDepth);
    if (dangerLevel > 0.1 && this._heatmapSamples.length < MAX_HEATMAP_SAMPLES) {
      this._heatmapSamples.push({
        position: { x: tipPosition.x, y: tipPosition.y, z: tipPosition.z },
        danger: dangerLevel,
        timestamp: elapsedTime
      });
    }
  }

  startBleed(structure: string): void {
    if (this._bleedingStartTime === null) {
      this._bleedingStartTime = this._highResTime;
    }
  }

  resolveBleed(): boolean {
    if (this._bleedingStartTime !== null && this._bleedingControlLatency === null) {
      this._bleedingControlLatency = this._highResTime - this._bleedingStartTime;
      return true;
    }
    return false;
  }

  isBleedingActive(): boolean {
    return this._bleedingStartTime !== null && this._bleedingControlLatency === null;
  }

  markDopplerUsed(): void {
    this._dopplerUsed = true;
    if (!this._hasApproachedICA) {
      this._dopplerUsedBeforeICA = true;
    }
  }

  calculateFinalScore(params: {
    timeElapsed: number;
    collisions: number;
    fatalCollisions: number;
  }): ScoringResult {
    const { timeElapsed, collisions, fatalCollisions } = params;

    const baseEfficiency = 100;
    const collisionPenalty = collisions * 5;
    const fatalPenalty = fatalCollisions * 50;
    const timeBonus = timeElapsed <= 120 ? 20 : 0;
    const mucosalBonus = collisions === 0 ? 20 : 0;

    let finalEfficiency = baseEfficiency - collisionPenalty - fatalPenalty + timeBonus + mucosalBonus;
    finalEfficiency = Math.max(0, Math.min(140, finalEfficiency));

    let fellowshipGrade: FellowshipGrade;
    let gradeLabel: string;
    let gradeDescription: string;

    if (finalEfficiency >= 90) {
      fellowshipGrade = 'fellowship';
      gradeLabel = 'Fellowship Level';
      gradeDescription = 'Outstanding work! Your technique demonstrates fellowship-level competency in transsphenoidal surgery.';
    } else if (finalEfficiency >= 70) {
      fellowshipGrade = 'competent';
      gradeLabel = 'Competent';
      gradeDescription = 'Good performance. Continue refining your technique for optimal patient outcomes.';
    } else {
      fellowshipGrade = 'needs_review';
      gradeLabel = 'Needs Review';
      gradeDescription = 'Review your trajectory and technique. Consider practicing individual components before the full procedure.';
    }

    return {
      baseEfficiency,
      collisionPenalty,
      fatalPenalty,
      timeBonus,
      mucosalBonus,
      finalEfficiency,
      fellowshipGrade,
      gradeLabel,
      gradeDescription
    };
  }

  getSummary(): MetricsSummary {
    return {
      timeNearICA: this._timeNearICA,
      wallStressIntegral: this._wallStressIntegral,
      bleedingControlLatency: this._bleedingControlLatency,
      dopplerUsed: this._dopplerUsedBeforeICA,
      totalCollisions: this._totalCollisions,
      fatalCollisions: this._fatalCollisions,
      heatmapSamples: this._heatmapSamples.slice(-100)
    };
  }

  getCoachingContext(): string {
    const summary = this.getSummary();
    let context = '';

    if (summary.timeNearICA > 5) {
      context += `Surgeon has spent ${summary.timeNearICA.toFixed(1)}s near ICA - prolonged proximity increases hemorrhage risk. `;
    }

    if (summary.wallStressIntegral > 2) {
      context += `High cumulative tissue stress detected (${summary.wallStressIntegral.toFixed(2)}) - recommend gentler manipulation. `;
    }

    if (this._hasApproachedICA && !this._dopplerUsedBeforeICA) {
      context += 'Surgeon approached ICA without using micro-Doppler for localization - safety protocol not followed. ';
    }

    if (summary.bleedingControlLatency !== null) {
      if (summary.bleedingControlLatency > 10) {
        context += `Bleeding control latency of ${summary.bleedingControlLatency.toFixed(1)}s - faster hemostasis response needed. `;
      } else {
        context += `Quick bleeding response (${summary.bleedingControlLatency.toFixed(1)}s) - good hemostatic technique. `;
      }
    }

    return context;
  }

  get timeNearICA(): number { return this._timeNearICA; }
  get wallStressIntegral(): number { return this._wallStressIntegral; }
  get bleedingControlLatency(): number | null { return this._bleedingControlLatency; }
  get dopplerUsedBeforeICA(): boolean { return this._dopplerUsedBeforeICA; }
  get peakStress(): number { return this._peakStress; }
  get heatmapSamples(): HeatmapSample[] { return this._heatmapSamples; }

  private distance3D(tip: Vector3D, target: { x: number; y: number; z: number }): number {
    const tipZ = -tip.z;
    return Math.sqrt(
      Math.pow(tip.x - target.x, 2) +
      Math.pow(tip.y - target.y, 2) +
      Math.pow(tipZ - target.z, 2)
    );
  }

  private getSeverityMultiplier(severity: string): number {
    switch (severity) {
      case 'minor': return 0.5;
      case 'moderate': return 1.5;
      case 'severe': return 3.0;
      case 'fatal': return 10.0;
      default: return 1.0;
    }
  }

  private calculateDangerLevel(icaDist: number, cnviDist: number, depth: number): number {
    if (depth < 7) return 0;

    let danger = 0;
    if (icaDist < PROXIMITY_THRESHOLD_ICA) {
      danger = Math.max(danger, 1 - (icaDist / PROXIMITY_THRESHOLD_ICA));
    }
    if (cnviDist < PROXIMITY_THRESHOLD_CNVI) {
      danger = Math.max(danger, 0.7 * (1 - (cnviDist / PROXIMITY_THRESHOLD_CNVI)));
    }

    return Math.min(1, danger);
  }
}
