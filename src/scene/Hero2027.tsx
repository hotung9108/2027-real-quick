import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';

interface Hero2027Props {
  year: number;
  isCelebrating: boolean;
  receiverName: string;
}

export function Hero2027({ year, isCelebrating, receiverName }: Hero2027Props) {
  const outerRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);

  const orbitalGems = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0] as [number, number, number];
    });
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const speedMult = isCelebrating ? 2.1 : 1;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.16 * speedMult;
      outerRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.22 * speedMult;
      innerRingRef.current.rotation.y += delta * 0.1 * speedMult;
    }
  });

  return (
    <group position={[0, 4.25, -9.5]}>
      {/* Outer Astrolabe Ring with 8 Glowing Star Nodes */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[3.85, 0.032, 16, 96]} />
          <meshStandardMaterial
            color="#ffd79e"
            emissive={isCelebrating ? '#ff8fb8' : '#ffb86b'}
            emissiveIntensity={isCelebrating ? 2.2 : 1.35}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>
        {orbitalGems.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive={idx % 2 === 0 ? '#ffd180' : '#ff8fb8'}
              emissiveIntensity={2.4}
            />
          </mesh>
        ))}
      </group>

      {/* Inner Constellation Ring */}
      <group ref={innerRingRef}>
        <mesh>
          <torusGeometry args={[3.25, 0.02, 16, 96]} />
          <meshStandardMaterial
            color="#f9a8d4"
            emissive="#f472b6"
            emissiveIntensity={isCelebrating ? 2.0 : 1.15}
            metalness={0.78}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Starlight Aura Halo */}
      <Sparkles
        count={48}
        scale={[6.5, 4.5, 2.5]}
        position={[0, 0, 0]}
        size={2.0}
        speed={0.45}
        color="#ffe2a8"
      />

      <Float speed={1.5} rotationIntensity={0.06} floatIntensity={0.28}>
        {/* Main 2027 Numerals */}
        <Text
          position={[0, 0.42, 0]}
          fontSize={2.05}
          letterSpacing={0.14}
          outlineWidth={0.03}
          outlineColor="#ff9ec4"
          anchorX="center"
          anchorY="middle"
        >
          {String(year)}
          <meshStandardMaterial
            color="#fff8eb"
            emissive={isCelebrating ? '#ff9ec7' : '#ffd28a'}
            emissiveIntensity={isCelebrating ? 2.1 : 1.45}
            metalness={0.55}
            roughness={0.18}
          />
        </Text>

        {/* Delicate Golden Divider Bar */}
        <mesh position={[0, -0.52, 0]}>
          <boxGeometry args={[3.6, 0.022, 0.022]} />
          <meshStandardMaterial color="#ffd79a" emissive="#ffb86b" emissiveIntensity={1.5} />
        </mesh>

        {/* Refined Subtitle */}
        <Text
          position={[0, -0.96, 0]}
          fontSize={0.34}
          letterSpacing={0.2}
          anchorX="center"
          anchorY="middle"
        >
          {isCelebrating
            ? `HAPPY NEW YEAR • ${receiverName.toUpperCase()}`
            : `NEW YEAR ${year} • ${receiverName.toUpperCase()}`}
          <meshStandardMaterial
            color="#ffe8f2"
            emissive="#f9a8d4"
            emissiveIntensity={1.15}
          />
        </Text>
      </Float>

      {/* Glowing Water Halo Ring Directly Beneath on the Lake */}
      <mesh position={[0, -4.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.9, 3.05, 64]} />
        <meshStandardMaterial
          color="#ffd79a"
          emissive="#ff9ec4"
          emissiveIntensity={1.2}
          transparent
          opacity={0.7}
        />
      </mesh>
    </group>
  );
}
