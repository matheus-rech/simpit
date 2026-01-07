import { useRef, useState, useMemo, useCallback, memo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RotateCcw, Brain, AlertTriangle, BookOpen, HelpCircle, X, Check, ChevronRight } from 'lucide-react';

interface StructureData {
  id: string;
  name: string;
  category: 'nasal' | 'sphenoid' | 'sellar' | 'vascular' | 'neural' | 'tumor';
  position: [number, number, number];
  dangerLevel: 'safe' | 'caution' | 'danger' | 'critical';
  clinicalDescription: string;
  clinicalPearls: string[];
}

const ANATOMICAL_STRUCTURES: StructureData[] = [
  {
    id: 'inferior_turbinate',
    name: 'Inferior Turbinate',
    category: 'nasal',
    position: [0.6, -0.2, -2],
    dangerLevel: 'safe',
    clinicalDescription: 'The inferior turbinate is the largest of the three turbinates. It warms and humidifies inspired air. During endoscopic approach, it serves as an important landmark for orientation.',
    clinicalPearls: [
      'Lateralize gently to create working space',
      'Avoid excessive manipulation to prevent epistaxis',
      'Mucosal decongestion improves visualization'
    ]
  },
  {
    id: 'middle_turbinate',
    name: 'Middle Turbinate',
    category: 'nasal',
    position: [0.5, 0.2, -3],
    dangerLevel: 'safe',
    clinicalDescription: 'The middle turbinate attaches to the skull base and is a critical landmark for identifying the sphenoid ostium. It overlies the middle meatus and ethmoid air cells.',
    clinicalPearls: [
      'Key landmark for sphenoid sinus localization',
      'Preserve when possible to maintain olfaction',
      'Attachment to skull base - risk of CSF leak if fractured'
    ]
  },
  {
    id: 'superior_turbinate',
    name: 'Superior Turbinate',
    category: 'nasal',
    position: [0.4, 0.4, -3.5],
    dangerLevel: 'caution',
    clinicalDescription: 'The superior turbinate is the smallest turbinate and provides olfactory epithelium. It lies just anterior to the sphenoid ostium.',
    clinicalPearls: [
      'Contains olfactory neuroepithelium',
      'Marks the superior limit of the sphenoethmoid recess',
      'Resection may affect smell'
    ]
  },
  {
    id: 'nasal_septum',
    name: 'Nasal Septum',
    category: 'nasal',
    position: [0, 0, -2],
    dangerLevel: 'safe',
    clinicalDescription: 'The nasal septum divides the nasal cavity. A posterior septectomy may be performed for binostril access during transsphenoidal surgery.',
    clinicalPearls: [
      'Posterior septectomy improves binostril access',
      'Septal deviation may require correction',
      'Septal flap for skull base reconstruction'
    ]
  },
  {
    id: 'sphenoid_ostium',
    name: 'Sphenoid Ostium',
    category: 'sphenoid',
    position: [0, 0.3, -6],
    dangerLevel: 'safe',
    clinicalDescription: 'The natural opening of the sphenoid sinus, located approximately 1.5cm above the choana and medial to the superior turbinate. This is the entry point for transsphenoidal surgery.',
    clinicalPearls: [
      'Located 1.5cm above the choana',
      'Medial to superior turbinate attachment',
      'Widen carefully with Kerrison rongeurs'
    ]
  },
  {
    id: 'sphenoid_sinus',
    name: 'Sphenoid Sinus',
    category: 'sphenoid',
    position: [0, 0, -7.5],
    dangerLevel: 'caution',
    clinicalDescription: 'The sphenoid sinus lies directly below the sella turcica. Its posterior wall forms the clivus. Pneumatization varies significantly between patients.',
    clinicalPearls: [
      'Variable pneumatization affects surgical approach',
      'Septum often deviates toward ICA',
      'Identify carotid and optic canal prominences'
    ]
  },
  {
    id: 'sella_turcica',
    name: 'Sella Turcica',
    category: 'sellar',
    position: [0, -0.3, -10],
    dangerLevel: 'caution',
    clinicalDescription: 'The "Turkish saddle" is a bony depression housing the pituitary gland. The sellar floor is opened to access pituitary tumors.',
    clinicalPearls: [
      'Thin sellar floor in most adenomas',
      'Identify midline using sphenoid septum',
      'Bluish discoloration indicates tumor'
    ]
  },
  {
    id: 'pituitary_fossa',
    name: 'Pituitary Fossa',
    category: 'sellar',
    position: [0, 0.2, -10],
    dangerLevel: 'caution',
    clinicalDescription: 'The pituitary gland resides within this dural-lined compartment. Normal gland is typically displaced by tumor and appears as a thin rim of tissue.',
    clinicalPearls: [
      'Preserve normal pituitary tissue',
      'Gland often displaced superiorly or laterally',
      'CSF leak indicates diaphragm breach'
    ]
  },
  {
    id: 'internal_carotid_artery',
    name: 'Internal Carotid Artery (ICA)',
    category: 'vascular',
    position: [0.9, 0, -9],
    dangerLevel: 'critical',
    clinicalDescription: 'CRITICAL DANGER: The internal carotid arteries course through the cavernous sinus lateral to the sella. Injury causes catastrophic hemorrhage requiring immediate packing and possible sacrifice.',
    clinicalPearls: [
      'ALWAYS use micro-Doppler before lateral dissection',
      'ICA injury = immediate tamponade with muscle/fascia',
      'Know location of carotid prominences in sphenoid',
      'Prepare balloon occlusion backup'
    ]
  },
  {
    id: 'optic_nerve',
    name: 'Optic Nerve (CN II)',
    category: 'neural',
    position: [0.5, 0.5, -9.5],
    dangerLevel: 'danger',
    clinicalDescription: 'DANGER: The optic nerves course superolateral to the pituitary. Injury causes permanent vision loss. Decompression may be required for compressive lesions.',
    clinicalPearls: [
      'Vision loss is often irreversible',
      'Optic canal dehiscence increases risk',
      'Avoid cautery near optic apparatus',
      'Staged decompression for large tumors'
    ]
  },
  {
    id: 'cavernous_sinus',
    name: 'Cavernous Sinus',
    category: 'neural',
    position: [0.7, 0.1, -9.5],
    dangerLevel: 'danger',
    clinicalDescription: 'The cavernous sinus contains the ICA and cranial nerves III, IV, V1, V2, and VI. The medial wall can be resected for tumor with cavernous sinus invasion.',
    clinicalPearls: [
      'Contains CN III, IV, V1, V2, VI and ICA',
      'Medial wall invasion is surgically accessible',
      'Lateral wall invasion often requires adjuvant therapy',
      'Knosp grading predicts resectability'
    ]
  },
  {
    id: 'cn_iii',
    name: 'Oculomotor Nerve (CN III)',
    category: 'neural',
    position: [0.85, 0.55, -9],
    dangerLevel: 'danger',
    clinicalDescription: 'CN III controls most eye movements and pupil constriction. It runs in the lateral wall of the cavernous sinus, superior to CN IV.',
    clinicalPearls: [
      'Injury causes ptosis and diplopia',
      'Eye deviates "down and out"',
      'Pupil may be dilated and fixed'
    ]
  },
  {
    id: 'cn_iv',
    name: 'Trochlear Nerve (CN IV)',
    category: 'neural',
    position: [0.9, 0.3, -9.2],
    dangerLevel: 'danger',
    clinicalDescription: 'CN IV is the thinnest cranial nerve, innervating the superior oblique muscle. It runs in the lateral cavernous sinus wall below CN III.',
    clinicalPearls: [
      'Thinnest and longest intracranial course',
      'Injury causes vertical diplopia',
      'Head tilt compensates for palsy'
    ]
  },
  {
    id: 'cn_v1',
    name: 'Ophthalmic Nerve (CN V1)',
    category: 'neural',
    position: [0.95, 0.15, -8.8],
    dangerLevel: 'caution',
    clinicalDescription: 'The ophthalmic division of the trigeminal nerve provides sensation to the forehead, upper eyelid, and cornea. Runs in the lateral cavernous sinus wall.',
    clinicalPearls: [
      'Provides corneal sensation',
      'Injury causes forehead numbness',
      'Risk of corneal ulceration if damaged'
    ]
  },
  {
    id: 'cn_v2',
    name: 'Maxillary Nerve (CN V2)',
    category: 'neural',
    position: [0.95, -0.08, -9],
    dangerLevel: 'caution',
    clinicalDescription: 'The maxillary division provides sensation to the midface, upper teeth, and palate. It exits through foramen rotundum.',
    clinicalPearls: [
      'Midface and upper dental sensation',
      'May be involved in cavernous sinus tumors',
      'Numbness is usually tolerable'
    ]
  },
  {
    id: 'cn_vi',
    name: 'Abducens Nerve (CN VI)',
    category: 'neural',
    position: [0.7, 0, -9.2],
    dangerLevel: 'danger',
    clinicalDescription: 'CN VI runs THROUGH the cavernous sinus (not in the wall), making it most vulnerable to injury. It controls lateral eye movement.',
    clinicalPearls: [
      'Most vulnerable nerve in cavernous sinus',
      'Runs adjacent to ICA within sinus',
      'Injury causes medial eye deviation',
      'Often first nerve affected by CS pathology'
    ]
  },
  {
    id: 'tumor_mass',
    name: 'Pituitary Adenoma with Cavernous Sinus Invasion',
    category: 'tumor',
    position: [0, 0.15, -10.5],
    dangerLevel: 'caution',
    clinicalDescription: 'This represents a pituitary macroadenoma with extension into the cavernous sinus (Knosp Grade 3A on left, Grade 2 on right). Complete resection may not be possible.',
    clinicalPearls: [
      'Debulk sellar component first',
      'Medial wall resection for CS invasion',
      'Residual tumor may need radiation',
      'Knosp 4 rarely achieves GTR'
    ]
  }
];

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: 'Which cranial nerve runs THROUGH the cavernous sinus rather than in its wall?',
    options: ['CN III', 'CN IV', 'CN VI', 'CN V1'],
    correctIndex: 2,
    explanation: 'CN VI (Abducens) runs through the cavernous sinus adjacent to the ICA, making it most vulnerable to injury.'
  },
  {
    id: 2,
    question: 'What is the most critical structure to identify before lateral dissection during transsphenoidal surgery?',
    options: ['Optic nerve', 'Middle turbinate', 'Internal carotid artery', 'Sphenoid septum'],
    correctIndex: 2,
    explanation: 'The ICA must always be identified with micro-Doppler before any lateral dissection to prevent catastrophic hemorrhage.'
  },
  {
    id: 3,
    question: 'Where is the sphenoid ostium located relative to the choana?',
    options: ['At the same level', 'Approximately 1.5cm above', 'Approximately 3cm above', '1cm below'],
    correctIndex: 1,
    explanation: 'The sphenoid ostium is located approximately 1.5cm above the choana, medial to the superior turbinate.'
  },
  {
    id: 4,
    question: 'Which Knosp grade indicates tumor encasement of the ICA?',
    options: ['Knosp 1', 'Knosp 2', 'Knosp 3', 'Knosp 4'],
    correctIndex: 3,
    explanation: 'Knosp Grade 4 indicates complete encasement of the intracavernous ICA, making gross total resection rarely achievable.'
  },
  {
    id: 5,
    question: 'What is the immediate management for ICA injury during transsphenoidal surgery?',
    options: ['Bipolar cautery', 'Direct suturing', 'Muscle/fascia tamponade', 'Proceed with resection'],
    correctIndex: 2,
    explanation: 'Immediate packing with muscle or fascia is the first step. Have preparations for angiography and possible balloon occlusion.'
  },
  {
    id: 6,
    question: 'Which turbinate contains olfactory neuroepithelium?',
    options: ['Inferior turbinate', 'Middle turbinate', 'Superior turbinate', 'None of the above'],
    correctIndex: 2,
    explanation: 'The superior turbinate contains olfactory neuroepithelium. Its resection may affect the sense of smell.'
  },
  {
    id: 7,
    question: 'What does a "down and out" eye position indicate?',
    options: ['CN IV palsy', 'CN VI palsy', 'CN III palsy', 'Optic nerve injury'],
    correctIndex: 2,
    explanation: 'CN III palsy causes the eye to deviate "down and out" due to unopposed action of the lateral rectus (CN VI) and superior oblique (CN IV).'
  },
  {
    id: 8,
    question: 'What is the purpose of a posterior septectomy?',
    options: ['Improve olfaction', 'Create binostril access', 'Decompress the optic nerve', 'Access the cavernous sinus'],
    correctIndex: 1,
    explanation: 'A posterior septectomy creates a common binostril corridor, allowing two surgeons to work simultaneously with separate instruments.'
  }
];

const SIDEBAR_CATEGORIES = [
  { id: 'nasal', name: 'Nasal Cavity', icon: '👃' },
  { id: 'sphenoid', name: 'Sphenoid Region', icon: '🦴' },
  { id: 'sellar', name: 'Sellar Region', icon: '🎯' },
  { id: 'vascular', name: 'Vascular (CRITICAL)', icon: '🩸' },
  { id: 'neural', name: 'Neural Structures', icon: '🧠' },
  { id: 'tumor', name: 'Tumor', icon: '⚠️' },
] as const;

const NasalTunnel = memo(function NasalTunnel() {
  const geometry = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -4),
      new THREE.Vector3(0, 0.2, -8),
      new THREE.Vector3(0, 0.3, -12),
    ]);
    return new THREE.TubeGeometry(path, 64, 1.2, 24, false);
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial 
        color="#ffb3a7" 
        side={THREE.BackSide}
        roughness={0.85}
        metalness={0.05}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
});

const InferiorTurbinate = memo(function InferiorTurbinate({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.6 : 0.6;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });
  
  const geometry = useMemo(() => new THREE.CapsuleGeometry(0.15, 0.8, 12, 20), []);
  
  return (
    <group position={[x, -0.2, -2]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhysicalMaterial 
          color={highlighted ? "#ff6666" : "#ff9999"}
          emissive={highlighted ? "#ff4444" : "#000000"}
          emissiveIntensity={highlighted ? 0.5 : 0}
          roughness={0.75}
        />
      </mesh>
    </group>
  );
});

const MiddleTurbinate = memo(function MiddleTurbinate({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.5 : 0.5;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });
  
  const geometry = useMemo(() => new THREE.CapsuleGeometry(0.12, 0.6, 12, 20), []);
  
  return (
    <group position={[x, 0.2, -3]}>
      <mesh ref={meshRef} rotation={[0, 0, side === 'left' ? 0.3 : -0.3]} geometry={geometry}>
        <meshPhysicalMaterial 
          color={highlighted ? "#ff8888" : "#ffaaaa"}
          emissive={highlighted ? "#ff4444" : "#000000"}
          emissiveIntensity={highlighted ? 0.5 : 0}
          roughness={0.78}
        />
      </mesh>
    </group>
  );
});

const SuperiorTurbinate = memo(function SuperiorTurbinate({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.4 : 0.4;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });
  
  const geometry = useMemo(() => new THREE.CapsuleGeometry(0.08, 0.4, 6, 12), []);
  
  return (
    <group position={[x, 0.4, -3.5]}>
      <mesh ref={meshRef} rotation={[0, 0, side === 'left' ? 0.2 : -0.2]} geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#ffaaaa" : "#ffbbbb"}
          emissive={highlighted ? "#ff4444" : "#000000"}
          emissiveIntensity={highlighted ? 0.5 : 0}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
});

const NasalSeptum = memo(function NasalSeptum({ highlighted }: { highlighted: boolean }) {
  const geometry = useMemo(() => new THREE.BoxGeometry(0.05, 0.8, 3), []);
  
  return (
    <group position={[0, 0, -2]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#ffaaaa" : "#ffcccc"}
          emissive={highlighted ? "#ff4444" : "#000000"}
          emissiveIntensity={highlighted ? 0.3 : 0}
          transparent
          opacity={0.7}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
});

const SphenoidOstium = memo(function SphenoidOstium({ highlighted }: { highlighted: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.15;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });
  
  const geometry = useMemo(() => new THREE.TorusGeometry(0.25, 0.08, 8, 24), []);
  
  return (
    <group position={[0, 0.3, -6]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#ff8866" : "#cc9999"}
          emissive={highlighted ? "#ff6644" : "#000000"}
          emissiveIntensity={highlighted ? 0.5 : 0}
          roughness={0.7}
        />
      </mesh>
      {highlighted && <pointLight color="#ff8866" intensity={0.5} distance={2} />}
    </group>
  );
});

const SphenoidSinus = memo(function SphenoidSinus({ highlighted }: { highlighted: boolean }) {
  const geometry = useMemo(() => new THREE.SphereGeometry(0.8, 16, 16), []);
  
  return (
    <group position={[0, 0, -7.5]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#664444" : "#553333"}
          emissive={highlighted ? "#aa4444" : "#000000"}
          emissiveIntensity={highlighted ? 0.3 : 0}
          transparent
          opacity={0.4}
          side={THREE.BackSide}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
});

const SellaTurcica = memo(function SellaTurcica({ highlighted }: { highlighted: boolean }) {
  const geometry = useMemo(() => new THREE.BoxGeometry(1.2, 0.3, 0.8), []);
  
  return (
    <group position={[0, -0.3, -10]}>
      <mesh rotation={[Math.PI / 4, 0, 0]} geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#eeddcc" : "#ddccbb"}
          emissive={highlighted ? "#ffccaa" : "#000000"}
          emissiveIntensity={highlighted ? 0.3 : 0}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
});

const PituitaryFossa = memo(function PituitaryFossa({ highlighted }: { highlighted: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });
  
  const geometry = useMemo(() => new THREE.SphereGeometry(0.5, 16, 16), []);
  
  return (
    <group position={[0, 0.2, -10]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial 
          color={highlighted ? "#ffddbb" : "#ffccaa"}
          emissive={highlighted ? "#ffaa77" : "#000000"}
          emissiveIntensity={highlighted ? 0.4 : 0}
          transparent
          opacity={0.8}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
});

const CarotidArtery = memo(function CarotidArtery({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.9 : 0.9;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pulseScale = 1 + Math.sin(clock.elapsedTime * 4) * 0.08;
    const highlightScale = highlighted ? 1.2 : 1;
    meshRef.current.scale.set(pulseScale * highlightScale, highlightScale, pulseScale * highlightScale);
    
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (material) {
      material.emissiveIntensity = highlighted ? 0.8 : (0.4 + Math.sin(clock.elapsedTime * 2) * 0.2);
    }
  });

  const geometry = useMemo(() => new THREE.CylinderGeometry(0.2, 0.2, 2, 16), []);

  return (
    <group position={[x, 0, -9]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial 
          color="#cc0000"
          emissive="#ff0000"
          emissiveIntensity={0.4}
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>
      <pointLight color="#ff0000" intensity={highlighted ? 1 : 0.5} distance={2} />
    </group>
  );
});

const OpticNerve = memo(function OpticNerve({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.5 : 0.5;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (material) {
      material.emissiveIntensity = highlighted ? 0.8 : 0.3;
    }
    if (highlighted) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.setScalar(scale);
    } else {
      meshRef.current.scale.setScalar(1);
    }
  });

  const geometry = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.8, 12), []);

  return (
    <group position={[x, 0.5, -9.5]}>
      <mesh ref={meshRef} rotation={[0, 0, Math.PI / 2]} geometry={geometry}>
        <meshStandardMaterial 
          color="#ffff88"
          emissive="#ffff00"
          emissiveIntensity={0.3}
          roughness={0.7}
        />
      </mesh>
      {highlighted && <pointLight color="#ffff00" intensity={0.6} distance={1.5} />}
    </group>
  );
});

const CavernousSinusWall = memo(function CavernousSinusWall({ side, highlighted }: { side: 'left' | 'right'; highlighted: boolean }) {
  const x = side === 'left' ? -0.7 : 0.7;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    if (material) {
      material.emissiveIntensity = highlighted ? 0.4 : 0.05;
    }
  });

  const geometry = useMemo(() => new THREE.BoxGeometry(0.15, 1.2, 1.5), []);
  
  return (
    <group position={[x, 0.1, -9.5]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhysicalMaterial 
          color={highlighted ? "#cc8888" : "#aa6666"}
          emissive="#ff4444"
          emissiveIntensity={0.05}
          roughness={0.7}
          transparent
          opacity={0.8}
        />
      </mesh>
      {highlighted && <pointLight color="#ff6666" intensity={0.5} distance={1.5} />}
    </group>
  );
});

const CranialNerve = memo(function CranialNerve({ type, side, highlighted }: { type: 'III' | 'IV' | 'V1' | 'V2' | 'VI'; side: 'left' | 'right'; highlighted: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const config = useMemo(() => {
    const x = side === 'left' ? -1 : 1;
    switch (type) {
      case 'III':
        return {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(x * 0.85 * 1.2, 0.6, -8.5),
            new THREE.Vector3(x * 0.85, 0.55, -9),
            new THREE.Vector3(x * 0.85 * 0.9, 0.5, -9.5),
            new THREE.Vector3(x * 0.85 * 0.85, 0.45, -10),
          ]),
          color: '#ffcc44',
          emissive: '#ffaa00',
          radius: 0.04
        };
      case 'IV':
        return {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(x * 0.9 * 1.15, 0.35, -8.8),
            new THREE.Vector3(x * 0.9, 0.3, -9.2),
            new THREE.Vector3(x * 0.9 * 0.95, 0.25, -9.7),
          ]),
          color: '#ffdd66',
          emissive: '#ffbb00',
          radius: 0.025
        };
      case 'V1':
        return {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(x * 0.95 * 1.1, 0.2, -8.3),
            new THREE.Vector3(x * 0.95, 0.15, -8.8),
            new THREE.Vector3(x * 0.95 * 0.95, 0.1, -9.3),
          ]),
          color: '#88cc88',
          emissive: '#44aa44',
          radius: 0.03
        };
      case 'V2':
        return {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(x * 0.95 * 1.05, -0.05, -8.5),
            new THREE.Vector3(x * 0.95 * 0.98, -0.08, -9),
            new THREE.Vector3(x * 0.95 * 0.92, -0.1, -9.5),
          ]),
          color: '#77bb77',
          emissive: '#33aa33',
          radius: 0.028
        };
      case 'VI':
        return {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(x * 0.75 * 0.8, -0.1, -8.5),
            new THREE.Vector3(x * 0.75 * 0.7, 0, -9),
            new THREE.Vector3(x * 0.75 * 0.65, 0.05, -9.5),
            new THREE.Vector3(x * 0.75 * 0.6, 0.1, -10),
          ]),
          color: '#ffee88',
          emissive: '#ff8800',
          radius: 0.035
        };
    }
  }, [type, side]);
  
  const geometry = useMemo(() => {
    return new THREE.TubeGeometry(config.curve, 16, config.radius, 8, false);
  }, [config]);
  
  useFrame(() => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (material) {
      material.emissiveIntensity = highlighted ? 0.8 : 0.1;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial 
        color={config.color}
        emissive={config.emissive}
        emissiveIntensity={0.1}
        roughness={0.7}
      />
    </mesh>
  );
});

const TumorMass = memo(function TumorMass({ highlighted }: { highlighted: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const scale = (highlighted ? 1.1 : 1) + Math.sin(clock.elapsedTime * 0.5) * 0.02;
    meshRef.current.scale.set(scale, scale, scale);
  });
  
  const mainGeometry = useMemo(() => new THREE.SphereGeometry(0.45, 20, 20), []);
  const lobe1Geometry = useMemo(() => new THREE.SphereGeometry(0.2, 12, 12), []);
  const lobe2Geometry = useMemo(() => new THREE.SphereGeometry(0.18, 12, 12), []);
  const lobe3Geometry = useMemo(() => new THREE.SphereGeometry(0.22, 12, 12), []);
  const lobe4Geometry = useMemo(() => new THREE.SphereGeometry(0.18, 12, 12), []);
  
  return (
    <group position={[0, 0.15, -10.5]}>
      <mesh ref={meshRef} geometry={mainGeometry}>
        <meshPhysicalMaterial 
          color={highlighted ? "#bb7788" : "#996677"}
          emissive={highlighted ? "#ff4466" : "#000000"}
          emissiveIntensity={highlighted ? 0.4 : 0}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[-0.25, 0.1, 0.2]} geometry={lobe1Geometry}>
        <meshPhysicalMaterial color="#aa7788" roughness={0.65} />
      </mesh>
      <mesh position={[0.2, -0.15, 0.15]} geometry={lobe2Geometry}>
        <meshPhysicalMaterial color="#887766" roughness={0.7} />
      </mesh>
      <mesh position={[-0.55, 0.15, 0.1]} geometry={lobe3Geometry}>
        <meshPhysicalMaterial 
          color="#aa5566"
          emissive="#ff4466"
          emissiveIntensity={0.15}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0.5, 0.05, 0.05]} geometry={lobe4Geometry}>
        <meshPhysicalMaterial 
          color="#996677"
          emissive="#ff5577"
          emissiveIntensity={0.1}
          roughness={0.6}
        />
      </mesh>
      {highlighted && <pointLight color="#ff6688" intensity={0.5} distance={2} />}
    </group>
  );
});

interface CameraControllerProps {
  targetPosition: [number, number, number] | null;
  onAnimationComplete: () => void;
}

function CameraController({ targetPosition, onAnimationComplete }: CameraControllerProps) {
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const startPosition = useRef(new THREE.Vector3());
  const targetVector = useRef(new THREE.Vector3());
  const progress = useRef(0);
  const savedTarget = useRef<[number, number, number] | null>(null);
  
  useFrame(() => {
    if (targetPosition && !isAnimating.current) {
      isAnimating.current = true;
      savedTarget.current = targetPosition;
      startPosition.current.copy(camera.position);
      targetVector.current.set(
        targetPosition[0] + 2,
        targetPosition[1] + 1,
        targetPosition[2] + 4
      );
      progress.current = 0;
    }
    
    if (isAnimating.current && savedTarget.current) {
      progress.current += 0.02;
      const t = Math.min(1, progress.current);
      const easeT = 1 - Math.pow(1 - t, 3);
      
      camera.position.lerpVectors(startPosition.current, targetVector.current, easeT);
      camera.lookAt(savedTarget.current[0], savedTarget.current[1], savedTarget.current[2]);
      
      if (t >= 1) {
        isAnimating.current = false;
        savedTarget.current = null;
        onAnimationComplete();
      }
    }
  });
  
  return null;
}

const AnatomyScene = memo(function AnatomyScene({ selectedStructure, onSelectStructure }: { selectedStructure: string | null; onSelectStructure: (id: string) => void }) {
  const [targetPosition, setTargetPosition] = useState<[number, number, number] | null>(null);
  
  const handleAnimationComplete = useCallback(() => {
    setTargetPosition(null);
  }, []);
  
  return (
    <>
      <PerspectiveCamera makeDefault position={[3, 2, 2]} fov={60} />
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={20}
        target={[0, 0, -6]}
      />
      <CameraController 
        targetPosition={targetPosition} 
        onAnimationComplete={handleAnimationComplete} 
      />
      
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[0, 0, -5]} intensity={0.5} color="#ffffee" />
      
      <NasalTunnel />
      <InferiorTurbinate side="left" highlighted={selectedStructure === 'inferior_turbinate'} />
      <InferiorTurbinate side="right" highlighted={selectedStructure === 'inferior_turbinate'} />
      <MiddleTurbinate side="left" highlighted={selectedStructure === 'middle_turbinate'} />
      <MiddleTurbinate side="right" highlighted={selectedStructure === 'middle_turbinate'} />
      <SuperiorTurbinate side="left" highlighted={selectedStructure === 'superior_turbinate'} />
      <SuperiorTurbinate side="right" highlighted={selectedStructure === 'superior_turbinate'} />
      <NasalSeptum highlighted={selectedStructure === 'nasal_septum'} />
      <SphenoidOstium highlighted={selectedStructure === 'sphenoid_ostium'} />
      <SphenoidSinus highlighted={selectedStructure === 'sphenoid_sinus'} />
      <SellaTurcica highlighted={selectedStructure === 'sella_turcica'} />
      <PituitaryFossa highlighted={selectedStructure === 'pituitary_fossa'} />
      <CarotidArtery side="left" highlighted={selectedStructure === 'internal_carotid_artery'} />
      <CarotidArtery side="right" highlighted={selectedStructure === 'internal_carotid_artery'} />
      <OpticNerve side="left" highlighted={selectedStructure === 'optic_nerve'} />
      <OpticNerve side="right" highlighted={selectedStructure === 'optic_nerve'} />
      <CavernousSinusWall side="left" highlighted={selectedStructure === 'cavernous_sinus'} />
      <CavernousSinusWall side="right" highlighted={selectedStructure === 'cavernous_sinus'} />
      <CranialNerve type="III" side="left" highlighted={selectedStructure === 'cn_iii'} />
      <CranialNerve type="III" side="right" highlighted={selectedStructure === 'cn_iii'} />
      <CranialNerve type="IV" side="left" highlighted={selectedStructure === 'cn_iv'} />
      <CranialNerve type="IV" side="right" highlighted={selectedStructure === 'cn_iv'} />
      <CranialNerve type="V1" side="left" highlighted={selectedStructure === 'cn_v1'} />
      <CranialNerve type="V1" side="right" highlighted={selectedStructure === 'cn_v1'} />
      <CranialNerve type="V2" side="left" highlighted={selectedStructure === 'cn_v2'} />
      <CranialNerve type="V2" side="right" highlighted={selectedStructure === 'cn_v2'} />
      <CranialNerve type="VI" side="left" highlighted={selectedStructure === 'cn_vi'} />
      <CranialNerve type="VI" side="right" highlighted={selectedStructure === 'cn_vi'} />
      <TumorMass highlighted={selectedStructure === 'tumor_mass'} />
    </>
  );
});

const StructureSidebar = memo(function StructureSidebar({ 
  selectedStructure, 
  onSelectStructure 
}: { 
  selectedStructure: string | null; 
  onSelectStructure: (id: string) => void;
}) {
  const getDangerColor = useCallback((level: string) => {
    switch (level) {
      case 'critical': return 'text-red-500 bg-red-500/20 border-red-500/50';
      case 'danger': return 'text-orange-400 bg-orange-400/20 border-orange-400/50';
      case 'caution': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/50';
      default: return 'text-green-400 bg-green-400/20 border-green-400/50';
    }
  }, []);
  
  return (
    <div className="w-72 h-full overflow-y-auto glass-panel p-3 space-y-3">
      <h2 className="text-lg font-bold text-white flex items-center gap-2">
        <Brain size={20} className="text-cyan-400" />
        Anatomical Structures
      </h2>
      
      {SIDEBAR_CATEGORIES.map(category => {
        const structures = ANATOMICAL_STRUCTURES.filter(s => s.category === category.id);
        if (structures.length === 0) return null;
        
        return (
          <div key={category.id} className="space-y-1">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <span>{category.icon}</span>
              {category.name}
            </h3>
            {structures.map(structure => (
              <button
                key={structure.id}
                onClick={() => onSelectStructure(structure.id)}
                className={`w-full text-left px-2 py-1.5 rounded-lg transition-all text-sm flex items-center justify-between
                  ${selectedStructure === structure.id 
                    ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300' 
                    : 'hover:bg-slate-700/50 text-slate-300 border border-transparent'
                  }`}
              >
                <span className="truncate">{structure.name}</span>
                {structure.dangerLevel !== 'safe' && (
                  <span className={`text-xs px-1.5 py-0.5 rounded border ${getDangerColor(structure.dangerLevel)}`}>
                    {structure.dangerLevel === 'critical' ? '!' : structure.dangerLevel === 'danger' ? '!!' : '!'}
                  </span>
                )}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
});

const EducationalPopup = memo(function EducationalPopup({ structure, onClose }: { structure: StructureData; onClose: () => void }) {
  const getDangerBadge = useCallback((level: string) => {
    switch (level) {
      case 'critical':
        return <span className="px-2 py-1 rounded bg-red-500/30 text-red-400 border border-red-500/50 text-xs font-bold flex items-center gap-1"><AlertTriangle size={12} /> CRITICAL DANGER</span>;
      case 'danger':
        return <span className="px-2 py-1 rounded bg-orange-500/30 text-orange-400 border border-orange-500/50 text-xs font-bold flex items-center gap-1"><AlertTriangle size={12} /> DANGER</span>;
      case 'caution':
        return <span className="px-2 py-1 rounded bg-yellow-500/30 text-yellow-400 border border-yellow-500/50 text-xs font-bold">CAUTION</span>;
      default:
        return <span className="px-2 py-1 rounded bg-green-500/30 text-green-400 border border-green-500/50 text-xs">SAFE</span>;
    }
  }, []);
  
  return (
    <div className="absolute bottom-4 right-4 w-96 glass-panel rounded-xl p-4 shadow-2xl border border-cyan-500/30">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold text-white">{structure.name}</h3>
          {getDangerBadge(structure.dangerLevel)}
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>
      
      <p className="text-sm text-slate-300 mb-4 leading-relaxed">{structure.clinicalDescription}</p>
      
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
          <BookOpen size={12} /> Clinical Pearls
        </h4>
        <ul className="space-y-1">
          {structure.clinicalPearls.map((pearl, index) => (
            <li key={index} className="text-xs text-slate-400 flex items-start gap-2">
              <ChevronRight size={12} className="text-cyan-500 mt-0.5 flex-shrink-0" />
              {pearl}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

const QuizMode = memo(function QuizMode({ onClose }: { onClose: () => void }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  
  const question = QUIZ_QUESTIONS[currentQuestion];
  
  const handleAnswer = useCallback((index: number) => {
    setSelectedAnswer(index);
    setShowResult(true);
    if (index === QUIZ_QUESTIONS[currentQuestion].correctIndex) {
      setScore(s => s + 1);
    }
  }, [currentQuestion]);
  
  const handleNext = useCallback(() => {
    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(c => c + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setQuizComplete(true);
    }
  }, [currentQuestion]);
  
  const handleTryAgain = useCallback(() => {
    setCurrentQuestion(0);
    setScore(0);
    setQuizComplete(false);
    setSelectedAnswer(null);
    setShowResult(false);
  }, []);
  
  if (quizComplete) {
    return (
      <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="glass-panel rounded-2xl p-8 max-w-md w-full mx-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
          <p className="text-4xl font-bold text-cyan-400 mb-4">{score} / {QUIZ_QUESTIONS.length}</p>
          <p className="text-slate-300 mb-6">
            {score === QUIZ_QUESTIONS.length ? 'Perfect score! Excellent anatomical knowledge!' :
             score >= QUIZ_QUESTIONS.length * 0.7 ? 'Great job! You know your anatomy well.' :
             'Keep studying! Review the structures and try again.'}
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={handleTryAgain} variant="outline" className="border-cyan-500 text-cyan-400">
              Try Again
            </Button>
            <Button onClick={onClose} className="bg-cyan-600 hover:bg-cyan-700">
              Back to Learning
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="glass-panel rounded-2xl p-6 max-w-lg w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="text-cyan-400" size={20} />
            <span className="text-sm text-slate-400">Question {currentQuestion + 1} of {QUIZ_QUESTIONS.length}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-4">{question.question}</h3>
        
        <div className="space-y-2 mb-4">
          {question.options.map((option, index) => {
            let buttonClass = 'w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ';
            if (showResult) {
              if (index === question.correctIndex) {
                buttonClass += 'bg-green-500/20 border-green-500 text-green-400';
              } else if (index === selectedAnswer) {
                buttonClass += 'bg-red-500/20 border-red-500 text-red-400';
              } else {
                buttonClass += 'bg-slate-800/50 border-slate-600 text-slate-400';
              }
            } else {
              buttonClass += selectedAnswer === index 
                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                : 'bg-slate-800/50 border-slate-600 text-slate-300 hover:border-slate-500';
            }
            
            return (
              <button
                key={index}
                onClick={() => !showResult && handleAnswer(index)}
                disabled={showResult}
                className={buttonClass}
              >
                <div className="flex items-center gap-2">
                  {showResult && index === question.correctIndex && <Check size={16} className="text-green-400" />}
                  {showResult && index === selectedAnswer && index !== question.correctIndex && <X size={16} className="text-red-400" />}
                  {option}
                </div>
              </button>
            );
          })}
        </div>
        
        {showResult && (
          <div className="bg-slate-800/50 rounded-lg p-3 mb-4 border border-slate-600">
            <p className="text-sm text-slate-300">{question.explanation}</p>
          </div>
        )}
        
        {showResult && (
          <Button onClick={handleNext} className="w-full bg-cyan-600 hover:bg-cyan-700">
            {currentQuestion < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'See Results'}
          </Button>
        )}
      </div>
    </div>
  );
});

export function AnatomyLearningScreen() {
  const { exitToMenu } = useNeuroSim();
  const [selectedStructure, setSelectedStructure] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  
  const selectedData = useMemo(() => 
    ANATOMICAL_STRUCTURES.find(s => s.id === selectedStructure),
    [selectedStructure]
  );
  
  const handleResetView = useCallback(() => {
    setSelectedStructure(null);
  }, []);
  
  const handleSelectStructure = useCallback((id: string) => {
    setSelectedStructure(id);
  }, []);
  
  const handleClosePopup = useCallback(() => {
    setSelectedStructure(null);
  }, []);
  
  const handleOpenQuiz = useCallback(() => {
    setShowQuiz(true);
  }, []);
  
  const handleCloseQuiz = useCallback(() => {
    setShowQuiz(false);
  }, []);
  
  return (
    <div className="h-screen w-screen bg-[#0a0e27] flex">
      <StructureSidebar 
        selectedStructure={selectedStructure} 
        onSelectStructure={handleSelectStructure} 
      />
      
      <div className="flex-1 relative">
        <Canvas gl={{ antialias: true }}>
          <color attach="background" args={['#0a0e27']} />
          <fog attach="fog" args={['#0a0e27', 10, 25]} />
          <AnatomyScene 
            selectedStructure={selectedStructure} 
            onSelectStructure={handleSelectStructure}
          />
        </Canvas>
        
        <div className="absolute top-4 left-4 flex gap-2">
          <Button
            onClick={exitToMenu}
            variant="outline"
            size="sm"
            className="glass-panel border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <ArrowLeft size={16} className="mr-1" />
            Back to Menu
          </Button>
        </div>
        
        <div className="absolute top-4 right-4 flex gap-2">
          <Button
            onClick={handleOpenQuiz}
            variant="outline"
            size="sm"
            className="glass-panel border-cyan-600/50 text-cyan-400 hover:bg-cyan-900/30"
          >
            <HelpCircle size={16} className="mr-1" />
            Quiz Mode
          </Button>
          <Button
            onClick={handleResetView}
            variant="outline"
            size="sm"
            className="glass-panel border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <RotateCcw size={16} className="mr-1" />
            Reset View
          </Button>
        </div>
        
        <div className="absolute bottom-4 left-4 glass-panel rounded-lg p-3 text-xs text-slate-400">
          <p className="font-semibold text-white mb-1">Controls</p>
          <p>Left Click + Drag: Rotate view</p>
          <p>Right Click + Drag: Pan view</p>
          <p>Scroll: Zoom in/out</p>
          <p>Click structure in sidebar: Focus</p>
        </div>
        
        {selectedData && (
          <EducationalPopup 
            structure={selectedData} 
            onClose={handleClosePopup} 
          />
        )}
        
        {showQuiz && <QuizMode onClose={handleCloseQuiz} />}
      </div>
    </div>
  );
}
