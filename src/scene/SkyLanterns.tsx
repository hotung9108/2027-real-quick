import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LanternWish } from '../config/loveConfig';

interface SkyLanternsProps {
  wishes: LanternWish[];
  openedIds: string[];
  hideLabels?: boolean;
  onSelectWish: (wish: LanternWish) => void;
}

interface SingleLanternProps {
  wish: LanternWish;
  index: number;
  isOpened: boolean;
  hideLabels?: boolean;
  bodyGeometry: THREE.LatheGeometry;
  onSelect: (wish: LanternWish) => void;
}

function SingleLantern({
  wish,
  index,
  isOpened,
  hideLabels = false,
  bodyGeometry,
  onSelect,
}: SingleLanternProps) {
  const groupRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const tasselRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const phase = index * 1.35;

    if (groupRef.current) {
      groupRef.current.position.y = wish.position[1] + Math.sin(t * 0.72 + phase) * 0.34;
      groupRef.current.position.x = wish.position[0] + Math.cos(t * 0.42 + phase) * 0.2;
      groupRef.current.rotation.y = Math.sin(t * 0.38 + phase) * 0.24;
      groupRef.current.rotation.z = Math.cos(t * 0.48 + phase) * 0.045;

      const targetScale = hovered ? 1.2 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }

    if (flameRef.current) {
      const flicker = 1 + Math.sin(t * 14 + index * 2) * 0.14;
      flameRef.current.scale.set(1, flicker, 1);
    }

    if (tasselRef.current) {
      tasselRef.current.rotation.z = Math.sin(t * 1.8 + phase) * 0.12;
      tasselRef.current.rotation.x = Math.cos(t * 1.4 + phase) * 0.08;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(wish);
  };

  return (
    <group
      ref={groupRef}
      position={wish.position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Smooth Curved Handcrafted Lantern Body (LatheGeometry) */}
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial
          color={isOpened ? '#ffe5cc' : wish.accentColor}
          emissive={wish.accentColor}
          emissiveIntensity={hovered ? 2.1 : isOpened ? 0.95 : 1.4}
          roughness={0.48}
          transparent
          opacity={0.94}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top & Bottom Golden Collars */}
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.022, 10, 28]} />
        <meshStandardMaterial color="#ffd58c" emissive="#e89b3c" emissiveIntensity={0.85} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 24]} />
        <meshStandardMaterial color="#3b182a" roughness={0.6} />
      </mesh>

      <mesh position={[0, -0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.23, 0.02, 10, 28]} />
        <meshStandardMaterial color="#ffd58c" emissive="#e89b3c" emissiveIntensity={0.8} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Delicate Hanging Tassel */}
      <group ref={tasselRef} position={[0, -0.4, 0]}>
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.038, 10, 10]} />
          <meshStandardMaterial color="#ffd58c" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.018, 0.045, 0.3, 10]} />
          <meshStandardMaterial color="#d9385a" emissive="#a81d3d" emissiveIntensity={0.55} roughness={0.6} />
        </mesh>
      </group>

      {/* Flickering Inner Flame */}
      <mesh ref={flameRef} position={[0, -0.22, 0]}>
        <sphereGeometry args={[0.095, 12, 12]} />
        <meshStandardMaterial color="#fff7e6" emissive="#ffaa44" emissiveIntensity={3.0} />
      </mesh>

      <pointLight color={wish.accentColor} intensity={hovered ? 2.4 : 1.05} distance={4.8} />

      {hovered && !hideLabels && (
        <Html center distanceFactor={12} position={[0, 0.9, 0]} zIndexRange={[5, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-amber-200/40 bg-[#120b24]/90 px-3 py-1 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md">
            🏮 {wish.title}
          </div>
        </Html>
      )}
    </group>
  );
}

export function SkyLanterns({ wishes, openedIds, hideLabels = false, onSelectWish }: SkyLanternsProps) {
  const bodyGeometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0.22, -0.38),
      new THREE.Vector2(0.32, -0.22),
      new THREE.Vector2(0.41, 0.02),
      new THREE.Vector2(0.39, 0.24),
      new THREE.Vector2(0.29, 0.39),
      new THREE.Vector2(0.2, 0.45),
    ];
    return new THREE.LatheGeometry(points, 24);
  }, []);

  useEffect(() => {
    return () => {
      bodyGeometry.dispose();
    };
  }, [bodyGeometry]);

  return (
    <group>
      {wishes.map((wish, idx) => (
        <SingleLantern
          key={wish.id}
          wish={wish}
          index={idx}
          isOpened={openedIds.includes(wish.id)}
          hideLabels={hideLabels}
          bodyGeometry={bodyGeometry}
          onSelect={onSelectWish}
        />
      ))}
    </group>
  );
}
