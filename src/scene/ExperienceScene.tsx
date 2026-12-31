import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { LanternWish } from '../config/loveConfig';
import { MidnightEnvironment } from './MidnightEnvironment';
import { Hero2027 } from './Hero2027';
import { SkyLanterns } from './SkyLanterns';
import { Fireworks3D, FireworksHandle } from './Fireworks3D';
import { SecretGiftBox3D } from './SecretGiftBox3D';

export type CameraPreset = 'overview' | 'gift' | 'sky';

const DESKTOP_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 3.3, 10.5], target: [0, 3.2, -5] },
  gift: { pos: [2.2, 2.0, 5.4], target: [0, 0.9, 2.2] },
  sky: { pos: [0, 2.2, 9.2], target: [0, 6.8, -11] },
};

const MOBILE_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 4.4, 16.5], target: [0, 3.0, -4] },
  gift: { pos: [2.4, 2.2, 6.4], target: [0, 0.9, 2.2] },
  sky: { pos: [0, 2.4, 12.5], target: [0, 7.0, -11] },
};

function CameraRig({ preset, isMobile }: { preset: CameraPreset; isMobile: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const presets = isMobile ? MOBILE_PRESETS : DESKTOP_PRESETS;
  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(...presets.overview.pos));
  const desiredTarget = useRef(new THREE.Vector3(...presets.overview.target));

  useEffect(() => {
    desiredPos.current.set(...presets[preset].pos);
    desiredTarget.current.set(...presets[preset].target);
    isTransitioning.current = true;
  }, [preset, presets]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 3.2);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.08 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={2.5}
      maxDistance={isMobile ? 42 : 34}
      zoomSpeed={isMobile ? 1.35 : 1.0}
      rotateSpeed={isMobile ? 0.8 : 1.0}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.488}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

interface ExperienceSceneProps {
  year: number;
  receiverName: string;
  wishes: LanternWish[];
  openedLanternIds: string[];
  isCelebrating: boolean;
  isGiftUnlocked: boolean;
  isGiftOpen: boolean;
  hideLabels?: boolean;
  cameraPreset: CameraPreset;
  fireworksRef: React.RefObject<FireworksHandle>;
  onSelectWish: (wish: LanternWish) => void;
  onOpenGift: () => void;
}

export function ExperienceScene({
  year,
  receiverName,
  wishes,
  openedLanternIds,
  isCelebrating,
  isGiftUnlocked,
  isGiftOpen,
  hideLabels = false,
  cameraPreset,
  fireworksRef,
  onSelectWish,
  onOpenGift,
}: ExperienceSceneProps) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const initialPos = isMobile ? MOBILE_PRESETS.overview.pos : DESKTOP_PRESETS.overview.pos;

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: initialPos, fov: isMobile ? 60 : 50, near: 0.1, far: 260 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#05030d']} />
      <fog attach="fog" args={['#070414', 34, 120]} />

      <ambientLight intensity={0.45} color="#b49be8" />
      <directionalLight position={[6, 12, 8]} intensity={0.75} color="#ffd8b0" />
      <pointLight position={[0, 4, -8]} intensity={1.6} color="#ff9ec4" distance={24} />

      <CameraRig preset={cameraPreset} isMobile={isMobile} />

      <MidnightEnvironment />
      <Hero2027 year={year} isCelebrating={isCelebrating} receiverName={receiverName} />
      <SkyLanterns wishes={wishes} openedIds={openedLanternIds} hideLabels={hideLabels} onSelectWish={onSelectWish} />
      <SecretGiftBox3D isUnlocked={isGiftUnlocked} isOpen={isGiftOpen} hideLabel={hideLabels} onOpenGift={onOpenGift} />
      <Fireworks3D ref={fireworksRef} isCelebrating={isCelebrating} />

      <EffectComposer>
        <Bloom
          intensity={1.15}
          luminanceThreshold={0.72}
          luminanceSmoothing={0.28}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.18} darkness={0.62} />
      </EffectComposer>
    </Canvas>
  );
}
