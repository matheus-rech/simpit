import { Vector3D } from './Vector3D';
import { EndoscopeState } from './EndoscopePhysics';

export type StructureType = 
  | 'nasal_septum'
  | 'middle_turbinate'
  | 'inferior_turbinate'
  | 'sphenoid_ostium'
  | 'carotid_artery'
  | 'optic_nerve'
  | 'pituitary'
  | 'sphenoid_sinus'
  | 'mucosa'
  | 'cn_iii'
  | 'cn_iv'
  | 'cn_vi'
  | 'cavernous_sinus'
  | 'dura';

export type CollisionSeverity = 'none' | 'minor' | 'moderate' | 'severe' | 'fatal';

export interface Collision {
  structure: StructureType;
  severity: CollisionSeverity;
  position: Vector3D;
  message: string;
  isFatal: boolean;
}

export interface AnatomicalStructure {
  type: StructureType;
  position: Vector3D;
  radius: number;
  severity: CollisionSeverity;
  isFatal: boolean;
}

const LEVEL_ANATOMY: Record<number, AnatomicalStructure[]> = {
  1: [
    { type: 'nasal_septum', position: new Vector3D(0, 0, -2), radius: 0.8, severity: 'minor', isFatal: false },
    { type: 'inferior_turbinate', position: new Vector3D(-0.6, -0.3, -3), radius: 0.5, severity: 'minor', isFatal: false },
    { type: 'middle_turbinate', position: new Vector3D(-0.5, 0.2, -5), radius: 0.6, severity: 'moderate', isFatal: false },
    { type: 'sphenoid_ostium', position: new Vector3D(0, 0.3, -7), radius: 0.4, severity: 'none', isFatal: false },
    { type: 'mucosa', position: new Vector3D(0.4, 0, -4), radius: 1.2, severity: 'minor', isFatal: false },
  ],
  2: [
    { type: 'nasal_septum', position: new Vector3D(0, 0, -2), radius: 0.7, severity: 'minor', isFatal: false },
    { type: 'sphenoid_ostium', position: new Vector3D(0, 0.2, -6), radius: 0.5, severity: 'none', isFatal: false },
    { type: 'sphenoid_sinus', position: new Vector3D(0, 0, -8), radius: 1.0, severity: 'none', isFatal: false },
    { type: 'carotid_artery', position: new Vector3D(-0.8, 0, -8.5), radius: 0.4, severity: 'fatal', isFatal: true },
    { type: 'carotid_artery', position: new Vector3D(0.8, 0, -8.5), radius: 0.4, severity: 'fatal', isFatal: true },
  ],
  3: [
    { type: 'sphenoid_sinus', position: new Vector3D(0, 0, -8), radius: 1.2, severity: 'none', isFatal: false },
    { type: 'pituitary', position: new Vector3D(0, 0.3, -9), radius: 0.8, severity: 'none', isFatal: false },
    { type: 'carotid_artery', position: new Vector3D(-1, 0, -9), radius: 0.5, severity: 'fatal', isFatal: true },
    { type: 'carotid_artery', position: new Vector3D(1, 0, -9), radius: 0.5, severity: 'fatal', isFatal: true },
    { type: 'optic_nerve', position: new Vector3D(-0.6, 0.5, -9.5), radius: 0.3, severity: 'severe', isFatal: false },
    { type: 'optic_nerve', position: new Vector3D(0.6, 0.5, -9.5), radius: 0.3, severity: 'severe', isFatal: false },
    { type: 'cn_iii', position: new Vector3D(-0.85, 0.5, -9), radius: 0.25, severity: 'moderate', isFatal: false },
    { type: 'cn_iii', position: new Vector3D(0.85, 0.5, -9), radius: 0.25, severity: 'moderate', isFatal: false },
    { type: 'cn_vi', position: new Vector3D(-0.6, 0, -9.2), radius: 0.2, severity: 'severe', isFatal: false },
    { type: 'cn_vi', position: new Vector3D(0.6, 0, -9.2), radius: 0.2, severity: 'severe', isFatal: false },
    { type: 'cavernous_sinus', position: new Vector3D(-0.7, 0, -9.5), radius: 0.4, severity: 'moderate', isFatal: false },
    { type: 'cavernous_sinus', position: new Vector3D(0.7, 0, -9.5), radius: 0.4, severity: 'moderate', isFatal: false },
  ],
  4: [
    { type: 'carotid_artery', position: new Vector3D(-0.9, 0, -8), radius: 0.6, severity: 'fatal', isFatal: true },
    { type: 'carotid_artery', position: new Vector3D(0.9, 0, -8), radius: 0.6, severity: 'fatal', isFatal: true },
    { type: 'pituitary', position: new Vector3D(0, 0.2, -9), radius: 1.0, severity: 'none', isFatal: false },
    { type: 'optic_nerve', position: new Vector3D(-0.5, 0.6, -9), radius: 0.35, severity: 'severe', isFatal: false },
    { type: 'optic_nerve', position: new Vector3D(0.5, 0.6, -9), radius: 0.35, severity: 'severe', isFatal: false },
    { type: 'cn_iii', position: new Vector3D(-0.85, 0.55, -9), radius: 0.25, severity: 'moderate', isFatal: false },
    { type: 'cn_iii', position: new Vector3D(0.85, 0.55, -9), radius: 0.25, severity: 'moderate', isFatal: false },
    { type: 'cn_iv', position: new Vector3D(-0.9, 0.3, -9.2), radius: 0.2, severity: 'moderate', isFatal: false },
    { type: 'cn_iv', position: new Vector3D(0.9, 0.3, -9.2), radius: 0.2, severity: 'moderate', isFatal: false },
    { type: 'cn_vi', position: new Vector3D(-0.65, 0, -9), radius: 0.22, severity: 'severe', isFatal: false },
    { type: 'cn_vi', position: new Vector3D(0.65, 0, -9), radius: 0.22, severity: 'severe', isFatal: false },
    { type: 'cavernous_sinus', position: new Vector3D(-0.7, 0.1, -9.5), radius: 0.45, severity: 'moderate', isFatal: false },
    { type: 'cavernous_sinus', position: new Vector3D(0.7, 0.1, -9.5), radius: 0.45, severity: 'moderate', isFatal: false },
    { type: 'dura', position: new Vector3D(0, -0.1, -10), radius: 0.8, severity: 'minor', isFatal: false },
  ],
  5: [
    { type: 'pituitary', position: new Vector3D(0, 0.2, -9), radius: 1.0, severity: 'none', isFatal: false },
    { type: 'carotid_artery', position: new Vector3D(-1, -0.1, -9), radius: 0.5, severity: 'fatal', isFatal: true },
    { type: 'carotid_artery', position: new Vector3D(1, -0.1, -9), radius: 0.5, severity: 'fatal', isFatal: true },
    { type: 'sphenoid_sinus', position: new Vector3D(0, 0, -7), radius: 1.5, severity: 'none', isFatal: false },
  ],
};

export class CollisionDetector {
  private currentLevel: number;
  private anatomy: AnatomicalStructure[];

  constructor(level: number = 1) {
    this.currentLevel = level;
    this.anatomy = LEVEL_ANATOMY[level] || LEVEL_ANATOMY[1];
  }

  setLevel(level: number): void {
    this.currentLevel = level;
    this.anatomy = LEVEL_ANATOMY[level] || LEVEL_ANATOMY[1];
  }

  detectCollision(state: EndoscopeState): Collision | null {
    const tipPos = state.tipPosition;

    for (const structure of this.anatomy) {
      const distance = tipPos.distanceTo(structure.position);
      
      if (distance < structure.radius) {
        if (structure.severity === 'none') {
          continue;
        }

        return {
          structure: structure.type,
          severity: structure.severity,
          position: structure.position.clone(),
          message: this.getCollisionMessage(structure.type, structure.severity),
          isFatal: structure.isFatal
        };
      }
    }

    return null;
  }

  private getCollisionMessage(type: StructureType, severity: CollisionSeverity): string {
    const messages: Record<StructureType, Record<CollisionSeverity, string>> = {
      nasal_septum: {
        none: '',
        minor: 'Minor contact with nasal septum',
        moderate: 'Moderate pressure on septum',
        severe: 'Significant septal trauma',
        fatal: 'Critical septal damage'
      },
      middle_turbinate: {
        none: '',
        minor: 'Brushing middle turbinate',
        moderate: 'Turbinate contact - adjust position',
        severe: 'Turbinate injury',
        fatal: 'Severe turbinate damage'
      },
      inferior_turbinate: {
        none: '',
        minor: 'Light inferior turbinate contact',
        moderate: 'Inferior turbinate pressure',
        severe: 'Turbinate laceration',
        fatal: 'Major turbinate injury'
      },
      sphenoid_ostium: {
        none: '',
        minor: 'Near sphenoid ostium',
        moderate: 'Ostium contact',
        severe: 'Ostium injury',
        fatal: 'Critical ostium damage'
      },
      carotid_artery: {
        none: '',
        minor: 'Approaching carotid',
        moderate: 'Carotid proximity warning',
        severe: 'CAROTID ARTERY CONTACT',
        fatal: 'CAROTID ARTERY INJURY - CATASTROPHIC HEMORRHAGE'
      },
      optic_nerve: {
        none: '',
        minor: 'Near optic nerve',
        moderate: 'Optic nerve proximity',
        severe: 'OPTIC NERVE INJURY - Vision at risk',
        fatal: 'Critical optic nerve damage'
      },
      pituitary: {
        none: '',
        minor: 'Approaching pituitary',
        moderate: 'Pituitary gland contact',
        severe: 'Pituitary damage',
        fatal: 'Critical pituitary injury'
      },
      sphenoid_sinus: {
        none: '',
        minor: 'In sphenoid sinus',
        moderate: 'Sinus wall contact',
        severe: 'Sinus injury',
        fatal: 'Critical sinus damage'
      },
      mucosa: {
        none: '',
        minor: 'Mucosal contact',
        moderate: 'Mucosal irritation',
        severe: 'Mucosal tear',
        fatal: 'Severe mucosal damage'
      },
      cn_iii: {
        none: '',
        minor: 'Near CN III (Oculomotor)',
        moderate: 'CN III contact - risk of ptosis/diplopia',
        severe: 'CN III INJURY - Eye movement affected',
        fatal: 'Critical oculomotor damage'
      },
      cn_iv: {
        none: '',
        minor: 'Near CN IV (Trochlear)',
        moderate: 'CN IV proximity warning',
        severe: 'CN IV INJURY - Superior oblique affected',
        fatal: 'Critical trochlear damage'
      },
      cn_vi: {
        none: '',
        minor: 'Near CN VI (Abducens)',
        moderate: 'CN VI contact - lateral rectus at risk',
        severe: 'CN VI INJURY - Lateral gaze palsy',
        fatal: 'Critical abducens damage'
      },
      cavernous_sinus: {
        none: '',
        minor: 'Approaching cavernous sinus',
        moderate: 'Cavernous sinus wall contact',
        severe: 'Cavernous sinus venous bleeding',
        fatal: 'Critical cavernous sinus injury'
      },
      dura: {
        none: '',
        minor: 'Dural contact',
        moderate: 'Dural pressure',
        severe: 'Dural tear - CSF leak risk',
        fatal: 'Critical dural injury'
      }
    };

    return messages[type]?.[severity] || 'Collision detected';
  }

  isInTargetZone(state: EndoscopeState, targetType: StructureType): boolean {
    const tipPos = state.tipPosition;
    
    for (const structure of this.anatomy) {
      if (structure.type === targetType) {
        const distance = tipPos.distanceTo(structure.position);
        return distance < structure.radius * 1.5;
      }
    }
    
    return false;
  }

  getAnatomy(): AnatomicalStructure[] {
    return [...this.anatomy];
  }
}
