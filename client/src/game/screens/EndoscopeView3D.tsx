import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Vignette, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';

function NasalTunnel() {
  const tunnelRef = useRef<THREE.Mesh>(null);
  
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
    <mesh ref={tunnelRef} geometry={geometry}>
      <meshPhysicalMaterial 
        color="#ffb3a7" 
        side={THREE.BackSide}
        roughness={0.85}
        metalness={0.05}
        clearcoat={0.1}
        clearcoatRoughness={0.8}
        sheen={0.3}
        sheenColor="#ff9999"
      />
    </mesh>
  );
}

interface AnatomyStructureProps {
  position: [number, number, number];
  color: string;
  emissive?: string;
  scale?: number;
  opacity?: number;
  isDanger?: boolean;
  pulse?: boolean;
  type: string;
}

function AnatomyStructure({ 
  position, 
  color, 
  emissive = '#000000',
  scale = 1, 
  opacity = 0.8,
  isDanger = false,
  pulse = false,
  type
}: AnatomyStructureProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { currentCollision } = useNeuroSim();
  
  const isColliding = currentCollision?.structure === type;
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    
    if (pulse) {
      const pulseScale = 1 + Math.sin(clock.elapsedTime * 3) * 0.05;
      meshRef.current.scale.setScalar(scale * pulseScale);
    }
    
    if (isColliding) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial 
        color={isColliding ? '#ff0000' : color}
        emissive={isDanger ? emissive : (isColliding ? '#ff0000' : '#000000')}
        emissiveIntensity={isDanger ? 0.3 : 0}
        transparent
        opacity={opacity}
        roughness={0.7}
        metalness={0.1}
      />
    </mesh>
  );
}

function InferiorTurbinate({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.6 : 0.6;
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    material.sheenColor.setHSL(0, 0.4, 0.5 + Math.sin(clock.elapsedTime * 0.5) * 0.05);
  });
  
  return (
    <group position={[x, -0.2, -2]}>
      <mesh ref={meshRef}>
        <capsuleGeometry args={[0.15, 0.8, 12, 20]} />
        <meshPhysicalMaterial 
          color="#ff9999"
          roughness={0.75}
          metalness={0.05}
          clearcoat={0.15}
          clearcoatRoughness={0.7}
          sheen={0.4}
          sheenColor="#ffaaaa"
        />
      </mesh>
    </group>
  );
}

function MiddleTurbinate({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.5 : 0.5;
  
  return (
    <group position={[x, 0.2, -3]}>
      <mesh rotation={[0, 0, side === 'left' ? 0.3 : -0.3]}>
        <capsuleGeometry args={[0.12, 0.6, 12, 20]} />
        <meshPhysicalMaterial 
          color="#ffaaaa"
          roughness={0.78}
          metalness={0.05}
          clearcoat={0.12}
          clearcoatRoughness={0.75}
          sheen={0.35}
          sheenColor="#ffbbbb"
        />
      </mesh>
    </group>
  );
}

function NasalSeptum() {
  return (
    <group position={[0, 0, -2]}>
      <mesh>
        <boxGeometry args={[0.05, 0.8, 3]} />
        <meshStandardMaterial 
          color="#ffcccc"
          transparent
          opacity={0.6}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

function SphenoidOstium() {
  return (
    <group position={[0, 0.3, -6]}>
      <mesh>
        <torusGeometry args={[0.25, 0.08, 8, 24]} />
        <meshStandardMaterial 
          color="#cc9999"
          roughness={0.7}
        />
      </mesh>
      <pointLight color="#ffffff" intensity={0.3} distance={2} />
    </group>
  );
}

function SphenoidSinus() {
  return (
    <group position={[0, 0, -7.5]}>
      <mesh>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial 
          color="#553333"
          transparent
          opacity={0.3}
          side={THREE.BackSide}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

function CarotidArtery({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.9 : 0.9;
  const meshRef = useRef<THREE.Mesh>(null);
  const { currentCollision } = useNeuroSim();
  
  const isColliding = currentCollision?.structure === 'carotid_artery';
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pulseScale = 1 + Math.sin(clock.elapsedTime * 4) * 0.08;
    meshRef.current.scale.set(pulseScale, 1, pulseScale);
    
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (isColliding) {
      material.emissiveIntensity = 1 + Math.sin(clock.elapsedTime * 15) * 0.5;
    } else {
      material.emissiveIntensity = 0.4 + Math.sin(clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <group position={[x, 0, -9]}>
      <mesh ref={meshRef}>
        <cylinderGeometry args={[0.2, 0.2, 2, 16]} />
        <meshStandardMaterial 
          color="#cc0000"
          emissive="#ff0000"
          emissiveIntensity={0.4}
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>
      <pointLight color="#ff0000" intensity={0.5} distance={1.5} />
    </group>
  );
}

function OpticNerve({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.5 : 0.5;
  const meshRef = useRef<THREE.Mesh>(null);
  const { currentCollision } = useNeuroSim();
  
  const isColliding = currentCollision?.structure === 'optic_nerve';
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (isColliding) {
      material.emissiveIntensity = 1 + Math.sin(clock.elapsedTime * 12) * 0.5;
    } else {
      material.emissiveIntensity = 0.3;
    }
  });

  return (
    <group position={[x, 0.5, -9.5]}>
      <mesh ref={meshRef} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.8, 12]} />
        <meshStandardMaterial 
          color="#ffff88"
          emissive="#ffff00"
          emissiveIntensity={0.3}
          roughness={0.7}
        />
      </mesh>
      <pointLight color="#ffff00" intensity={0.3} distance={1} />
    </group>
  );
}

function PituitaryFossa() {
  return (
    <group position={[0, 0.2, -10]}>
      <mesh>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial 
          color="#ffccaa"
          transparent
          opacity={0.7}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

function SellaTurcica() {
  return (
    <group position={[0, -0.3, -10]}>
      <mesh rotation={[Math.PI / 4, 0, 0]}>
        <boxGeometry args={[1.2, 0.3, 0.8]} />
        <meshStandardMaterial 
          color="#ddccbb"
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

function CavernousSinusWall({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.7 : 0.7;
  const meshRef = useRef<THREE.Mesh>(null);
  const { currentCollision, endoscopeState } = useNeuroSim();
  
  const isNearby = endoscopeState.insertionDepth > 8 && 
                   Math.abs(endoscopeState.tipPosition.x - (side === 'left' ? -0.7 : 0.7)) < 0.5;
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    if (isNearby) {
      material.emissiveIntensity = 0.2 + Math.sin(clock.elapsedTime * 3) * 0.1;
    } else {
      material.emissiveIntensity = 0.05;
    }
  });
  
  return (
    <group position={[x, 0.1, -9.5]}>
      <mesh ref={meshRef}>
        <boxGeometry args={[0.15, 1.2, 1.5]} />
        <meshPhysicalMaterial 
          color="#aa6666"
          emissive="#ff4444"
          emissiveIntensity={0.05}
          roughness={0.7}
          clearcoat={0.2}
          clearcoatRoughness={0.6}
        />
      </mesh>
      {isNearby && (
        <pointLight color="#ff6666" intensity={0.3} distance={1} />
      )}
    </group>
  );
}

function TumorMass() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { endoscopeState } = useNeuroSim();
  
  const isNearby = endoscopeState.insertionDepth > 9;
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const scale = 1 + Math.sin(clock.elapsedTime * 0.5) * 0.02;
    meshRef.current.scale.set(scale, scale, scale);
  });
  
  return (
    <group position={[0, 0.15, -10.5]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.45, 20, 20]} />
        <meshPhysicalMaterial 
          color="#996677"
          roughness={0.6}
          clearcoat={0.15}
          clearcoatRoughness={0.7}
          sheen={0.3}
          sheenColor="#cc8899"
        />
      </mesh>
      <mesh position={[-0.25, 0.1, 0.2]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshPhysicalMaterial 
          color="#aa7788"
          roughness={0.65}
          clearcoat={0.1}
        />
      </mesh>
      <mesh position={[0.2, -0.15, 0.15]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshPhysicalMaterial 
          color="#887766"
          roughness={0.7}
        />
      </mesh>
      {isNearby && (
        <pointLight color="#aa6677" intensity={0.2} distance={1.5} />
      )}
    </group>
  );
}

function CavernousSinusLabel() {
  const { endoscopeState } = useNeuroSim();
  const isVisible = endoscopeState.insertionDepth > 8;
  
  if (!isVisible) return null;
  
  return (
    <group position={[0, 0.8, -9.5]}>
      <pointLight color="#00ffff" intensity={0.2} distance={0.8} />
    </group>
  );
}

function SuperiorTurbinate({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.4 : 0.4;
  
  return (
    <group position={[x, 0.4, -3.5]}>
      <mesh rotation={[0, 0, side === 'left' ? 0.2 : -0.2]}>
        <capsuleGeometry args={[0.08, 0.4, 6, 12]} />
        <meshStandardMaterial 
          color="#ffbbbb"
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
    </group>
  );
}

function SphenoethmoidalRecess() {
  return (
    <group position={[0, 0.5, -4.5]}>
      <mesh>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshStandardMaterial 
          color="#dd8888"
          roughness={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>
    </group>
  );
}

function PosteriorNasalArtery({ side }: { side: 'left' | 'right' }) {
  const x = side === 'left' ? -0.7 : 0.7;
  const meshRef = useRef<THREE.Mesh>(null);
  
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.1, -3),
      new THREE.Vector3(x * 0.9, 0, -3.5),
      new THREE.Vector3(x * 0.8, 0.1, -4),
      new THREE.Vector3(x * 0.7, 0.15, -4.5),
    ]);
  }, [x]);
  
  const geometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 20, 0.03, 8, false);
  }, [curve]);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    material.emissiveIntensity = 0.2 + Math.sin(clock.elapsedTime * 3) * 0.1;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial 
        color="#aa3333"
        emissive="#ff0000"
        emissiveIntensity={0.2}
        roughness={0.7}
      />
    </mesh>
  );
}

function Choana() {
  return (
    <group position={[0, 0, -5]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.05, 8, 24]} />
        <meshStandardMaterial 
          color="#996666"
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

function BloodParticles() {
  const { currentCollision, endoscopeState } = useNeuroSim();
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 60;
  
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const ages = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = -Math.random() * 0.02 - 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      ages[i] = -1;
    }
    
    return { positions, velocities, ages };
  }, []);
  
  const spawnIndex = useRef(0);
  
  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    
    if (currentCollision && currentCollision.severity !== 'none' && currentCollision.severity !== 'minor') {
      const depth = endoscopeState.insertionDepth;
      const tipX = endoscopeState.tipPosition.x * 0.3;
      const tipY = -endoscopeState.tipPosition.y * 0.3;
      
      for (let j = 0; j < 3; j++) {
        const i = spawnIndex.current;
        positions[i * 3] = tipX + (Math.random() - 0.5) * 0.1;
        positions[i * 3 + 1] = tipY + (Math.random() - 0.5) * 0.1;
        positions[i * 3 + 2] = -depth - 0.2;
        particles.ages[i] = 0;
        particles.velocities[i * 3] = (Math.random() - 0.5) * 0.03;
        particles.velocities[i * 3 + 1] = -Math.random() * 0.02 - 0.005;
        particles.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
        spawnIndex.current = (spawnIndex.current + 1) % particleCount;
      }
    }
    
    for (let i = 0; i < particleCount; i++) {
      if (particles.ages[i] >= 0) {
        positions[i * 3] += particles.velocities[i * 3];
        positions[i * 3 + 1] += particles.velocities[i * 3 + 1];
        positions[i * 3 + 2] += particles.velocities[i * 3 + 2];
        particles.ages[i] += 0.016;
        
        if (particles.ages[i] > 2) {
          positions[i * 3] = 100;
          positions[i * 3 + 1] = 100;
          positions[i * 3 + 2] = 100;
          particles.ages[i] = -1;
        }
      }
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        color="#cc0000"
        size={0.02}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

function EndoscopeLight() {
  const { endoscopeState } = useNeuroSim();
  const lightRef = useRef<THREE.SpotLight>(null);
  
  useFrame(() => {
    if (!lightRef.current) return;
    lightRef.current.position.z = -endoscopeState.insertionDepth + 0.5;
    lightRef.current.target.position.z = -endoscopeState.insertionDepth - 2;
    lightRef.current.target.updateMatrixWorld();
  });

  return (
    <>
      <spotLight
        ref={lightRef}
        position={[0, 0, 0]}
        angle={0.8}
        penumbra={0.5}
        intensity={3}
        color="#ffffee"
        castShadow
        distance={15}
      />
      <ambientLight intensity={0.15} color="#ffeeee" />
    </>
  );
}

function Crosshair() {
  const { currentCollision, endoscopeState } = useNeuroSim();
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.position.z = -endoscopeState.insertionDepth - 0.3;
    groupRef.current.position.x = endoscopeState.tipPosition.x * 0.5;
    groupRef.current.position.y = -endoscopeState.tipPosition.y * 0.5;
  });
  
  const color = currentCollision ? (currentCollision.isFatal ? '#ff0000' : '#ff8800') : '#00ffff';

  return (
    <group ref={groupRef}>
      <mesh>
        <ringGeometry args={[0.03, 0.04, 32]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <planeGeometry args={[0.01, 0.04]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <planeGeometry args={[0.01, 0.04]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0.06, 0, 0]}>
        <planeGeometry args={[0.04, 0.01]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[-0.06, 0, 0]}>
        <planeGeometry args={[0.04, 0.01]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function EndoscopeCamera() {
  const { endoscopeState, scopeAngle } = useNeuroSim();
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  useFrame(() => {
    if (!cameraRef.current) return;
    
    const depth = endoscopeState.insertionDepth;
    cameraRef.current.position.z = -depth;
    cameraRef.current.position.x = endoscopeState.tipPosition.x * 0.3;
    cameraRef.current.position.y = -endoscopeState.tipPosition.y * 0.3;
    
    const tiltAngle = (scopeAngle * Math.PI) / 180;
    cameraRef.current.rotation.x = tiltAngle * 0.3;
    
    cameraRef.current.lookAt(
      endoscopeState.tipPosition.x * 0.3,
      -endoscopeState.tipPosition.y * 0.3 + Math.sin(tiltAngle) * 2,
      -depth - 3
    );
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      fov={90}
      near={0.1}
      far={20}
      position={[0, 0, 0]}
    />
  );
}

function Scene() {
  return (
    <>
      <EndoscopeCamera />
      <EndoscopeLight />
      
      <fog attach="fog" args={['#1a0a0a', 0.5, 8]} />
      
      <NasalTunnel />
      
      <InferiorTurbinate side="left" />
      <InferiorTurbinate side="right" />
      <MiddleTurbinate side="left" />
      <MiddleTurbinate side="right" />
      <SuperiorTurbinate side="left" />
      <SuperiorTurbinate side="right" />
      <NasalSeptum />
      
      <SphenoethmoidalRecess />
      <PosteriorNasalArtery side="left" />
      <PosteriorNasalArtery side="right" />
      <Choana />
      
      <SphenoidOstium />
      <SphenoidSinus />
      
      <CarotidArtery side="left" />
      <CarotidArtery side="right" />
      <OpticNerve side="left" />
      <OpticNerve side="right" />
      <PituitaryFossa />
      <SellaTurcica />
      
      <CavernousSinusWall side="left" />
      <CavernousSinusWall side="right" />
      <TumorMass />
      <CavernousSinusLabel />
      
      <BloodParticles />
      <Crosshair />
    </>
  );
}

interface AnatomicalZone {
  name: string;
  depthRange: [number, number];
  structures: string[];
  clinicalPearl: string;
  dangerLevel: 'safe' | 'caution' | 'danger';
}

const ANATOMICAL_ZONES: AnatomicalZone[] = [
  {
    name: 'Nasal Cavity',
    depthRange: [0, 3],
    structures: ['Inferior Turbinates', 'Middle Turbinates', 'Nasal Septum'],
    clinicalPearl: 'Navigate medially along the septum. Minor mucosal contact is acceptable.',
    dangerLevel: 'safe'
  },
  {
    name: 'Posterior Nasal Cavity',
    depthRange: [3, 5],
    structures: ['Superior Turbinate', 'Sphenoethmoidal Recess'],
    clinicalPearl: 'Look superiorly for the sphenoid ostium at 30° scope angle.',
    dangerLevel: 'safe'
  },
  {
    name: 'Sphenoid Ostium',
    depthRange: [5, 7],
    structures: ['Natural Sphenoid Opening', 'Posterior Septum'],
    clinicalPearl: '30° scope optimal. Ostium typically 1.5cm above choana.',
    dangerLevel: 'caution'
  },
  {
    name: 'Sphenoid Sinus',
    depthRange: [7, 9],
    structures: ['Sellar Floor', 'Carotid Prominences', 'Optic Protuberances'],
    clinicalPearl: 'DANGER: Identify carotid and optic prominences before drilling.',
    dangerLevel: 'danger'
  },
  {
    name: 'Sellar Region',
    depthRange: [9, 12],
    structures: ['Pituitary Fossa', 'Cavernous Sinus', 'Optic Chiasm'],
    clinicalPearl: 'CRITICAL: Lateral = carotid, Superior = optic chiasm.',
    dangerLevel: 'danger'
  }
];

function EducationalOverlay() {
  const { endoscopeState, scopeAngle } = useNeuroSim();
  const depth = endoscopeState.insertionDepth;
  
  const currentZone = ANATOMICAL_ZONES.find(
    zone => depth >= zone.depthRange[0] && depth < zone.depthRange[1]
  ) || ANATOMICAL_ZONES[0];
  
  const zoneColors = {
    safe: 'border-green-500/50 bg-green-500/10',
    caution: 'border-yellow-500/50 bg-yellow-500/10',
    danger: 'border-red-500/50 bg-red-500/10'
  };
  
  const zoneBadge = {
    safe: 'bg-green-500',
    caution: 'bg-yellow-500',
    danger: 'bg-red-500'
  };

  return (
    <div className={`absolute bottom-4 left-4 right-4 p-3 rounded-lg border ${zoneColors[currentZone.dangerLevel]}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${zoneBadge[currentZone.dangerLevel]}`} />
          <span className="text-white font-semibold text-sm">{currentZone.name}</span>
        </div>
        <span className="text-cyan-400 font-mono text-xs">
          {depth.toFixed(1)}cm | {scopeAngle}°
        </span>
      </div>
      <div className="text-xs text-slate-300 mb-1">
        <span className="text-slate-400">Structures: </span>
        {currentZone.structures.join(' • ')}
      </div>
      <div className="text-xs text-yellow-200 italic">
        💡 {currentZone.clinicalPearl}
      </div>
    </div>
  );
}

function DepthIndicator() {
  const { endoscopeState, scopeAngle } = useNeuroSim();
  
  return (
    <div className="absolute top-4 right-4 text-cyan-400 font-mono text-sm bg-black/70 px-3 py-2 rounded">
      <div>Depth: {endoscopeState.insertionDepth.toFixed(1)} cm</div>
      <div>Angle: {scopeAngle}°</div>
    </div>
  );
}

const STRUCTURE_LEARNING: Record<string, { name: string; clinicalPearl: string }> = {
  inferior_turbinate: {
    name: 'Inferior Turbinate',
    clinicalPearl: 'Minor contact acceptable. Avoid aggressive manipulation to prevent epistaxis.'
  },
  middle_turbinate: {
    name: 'Middle Turbinate',
    clinicalPearl: 'Key landmark. Stay medial to avoid frontal recess injury.'
  },
  nasal_septum: {
    name: 'Nasal Septum',
    clinicalPearl: 'Posterior septum thins near sphenoid. Use gentle technique.'
  },
  sphenoid_ostium: {
    name: 'Sphenoid Ostium',
    clinicalPearl: 'Natural opening ~1.5cm above choana. Your surgical gateway.'
  },
  carotid_artery: {
    name: 'Internal Carotid Artery',
    clinicalPearl: 'CRITICAL: Injury causes massive hemorrhage. Immediate packing required.'
  },
  optic_nerve: {
    name: 'Optic Nerve',
    clinicalPearl: 'CRITICAL: Injury causes permanent vision loss. No recovery possible.'
  },
  pituitary_fossa: {
    name: 'Pituitary Fossa',
    clinicalPearl: 'Target region. Identify tumor boundaries before resection.'
  }
};

function CollisionWarning() {
  const { currentCollision } = useNeuroSim();
  
  if (!currentCollision) return null;
  
  const structureInfo = STRUCTURE_LEARNING[currentCollision.structure];
  
  return (
    <div className={`absolute top-4 left-4 right-4 p-3 rounded-lg ${
      currentCollision.isFatal 
        ? 'bg-red-500/90' 
        : 'bg-orange-500/90'
    }`}>
      <p className="text-white font-bold text-center mb-1">
        {currentCollision.isFatal ? '⚠️ CRITICAL: ' : '⚠️ WARNING: '}
        {structureInfo?.name || currentCollision.structure}
      </p>
      <p className="text-white/80 text-xs text-center">
        {structureInfo?.clinicalPearl || currentCollision.message}
      </p>
    </div>
  );
}

export function EndoscopeView3D() {
  const { currentCollision } = useNeuroSim();
  
  return (
    <div className={`relative w-full h-full rounded-xl overflow-hidden border-4 transition-all ${
      currentCollision 
        ? currentCollision.isFatal 
          ? 'border-red-500 animate-pulse' 
          : 'border-orange-500'
        : 'border-slate-700'
    }`}>
      <Canvas
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#0a0505' }}
      >
        <Scene />
        <EffectComposer enableNormalPass={false}>
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
          <Bloom 
            intensity={0.5} 
            luminanceThreshold={0.2} 
            luminanceSmoothing={0.9} 
            height={300} 
          />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new THREE.Vector2(0.001, 0.001)}
            radialModulation={false}
            modulationOffset={0.15}
          />
          <Noise opacity={0.05} />
        </EffectComposer>
      </Canvas>
      
      <DepthIndicator />
      <CollisionWarning />
      <EducationalOverlay />
      
      <div className="absolute inset-0 pointer-events-none rounded-full border-[40px] border-black/80" 
        style={{ 
          borderRadius: '50%',
          margin: '-20px'
        }} 
      />
    </div>
  );
}
