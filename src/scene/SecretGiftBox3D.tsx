import { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface SecretGiftBox3DProps {
  isUnlocked: boolean;
  isOpen: boolean;
  hideLabel?: boolean;
  onOpenGift: () => void;
}

export function SecretGiftBox3D({
  isUnlocked,
  isOpen,
  hideLabel = false,
  onOpenGift,
}: SecretGiftBox3DProps) {
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const auraRingRef = useRef<THREE.Mesh>(null);
  const sealOrbRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (boxGroupRef.current) {
      boxGroupRef.current.position.y = 0.78 + Math.sin(t * 1.5) * 0.045;
      if (!isOpen) {
        boxGroupRef.current.rotation.y = Math.sin(t * 0.55) * 0.16;
      }
    }
    if (lidRef.current) {
      const targetRotX = isOpen ? -1.18 : 0;
      const targetPosY = isOpen ? 0.62 : 0.48;
      const targetPosZ = isOpen ? -0.36 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRotX, delta * 5);
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetPosY, delta * 5);
      lidRef.current.position.z = THREE.MathUtils.lerp(lidRef.current.position.z, targetPosZ, delta * 5);
    }
    if (auraRingRef.current) {
      auraRingRef.current.rotation.z = t * 0.5;
    }
    if (sealOrbRef.current) {
      sealOrbRef.current.position.y = 0.75 + Math.sin(t * 1.6) * 0.07;
      sealOrbRef.current.rotation.y = t * 0.6;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (isUnlocked) {
      onOpenGift();
    }
  };

  return (
    <group position={[0, 0.12, 2.25]}>
      {/* Glowing Pedestal Base on the Pier */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.85, 0.96, 0.14, 32]} />
        <meshStandardMaterial color="#251636" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh ref={auraRingRef} position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.74, 0.84, 32]} />
        <meshStandardMaterial
          color={isUnlocked ? '#ffd79a' : '#c49bff'}
          emissive={isUnlocked ? '#ffae52' : '#9f6bff'}
          emissiveIntensity={hovered || isOpen ? 2.4 : 1.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {!isUnlocked ? (
        /* Sealed Countdown Crystal before 00:00:00 */
        <group>
          <mesh ref={sealOrbRef} position={[0, 0.75, 0]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#d8b4fe"
              emissive="#a855f7"
              emissiveIntensity={1.6}
              metalness={0.65}
              roughness={0.2}
              transparent
              opacity={0.85}
            />
          </mesh>
          <Sparkles count={14} scale={[1.2, 1.2, 1.2]} position={[0, 0.75, 0]} size={1.5} speed={0.4} color="#e9d5ff" />
          <pointLight position={[0, 0.8, 0]} color="#c084fc" intensity={1.8} distance={4.5} />

          {!hideLabel && (
            <Html center distanceFactor={9} position={[0, 1.45, 0]} zIndexRange={[5, 0]}>
              <div className="pointer-events-none whitespace-nowrap rounded-full border border-purple-300/35 bg-[#160d2a]/85 px-3 py-1 text-[11px] font-medium text-purple-100 shadow-lg backdrop-blur-md">
                ⏳ Quà bí mật mở lúc 00:00
              </div>
            </Html>
          )}
        </group>
      ) : (
        /* Unlocked 3D Gift Box at 00:00:00 (or Dev Mock) */
        <group
          ref={boxGroupRef}
          position={[0, 0.78, 0]}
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
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.78, 0.92]} />
            <meshStandardMaterial
              color="#881c3e"
              roughness={0.4}
              metalness={0.22}
              emissive={hovered ? '#5a1228' : '#240511'}
            />
          </mesh>

          <mesh position={[0, -0.37, 0]}>
            <boxGeometry args={[0.96, 0.06, 0.96]} />
            <meshStandardMaterial color="#ffd79a" metalness={0.85} roughness={0.2} />
          </mesh>

          <mesh>
            <boxGeometry args={[0.95, 0.79, 0.16]} />
            <meshStandardMaterial
              color="#ffd79a"
              emissive="#f5b461"
              emissiveIntensity={0.65}
              metalness={0.82}
              roughness={0.2}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.16, 0.79, 0.95]} />
            <meshStandardMaterial
              color="#ffd79a"
              emissive="#f5b461"
              emissiveIntensity={0.65}
              metalness={0.82}
              roughness={0.2}
            />
          </mesh>

          <pointLight
            position={[0, 0.35, 0]}
            color="#ffd28a"
            intensity={isOpen ? 4.5 : hovered ? 2.4 : 1.2}
            distance={5.5}
          />

          <Sparkles
            count={isOpen ? 36 : 16}
            scale={[1.4, 1.4, 1.4]}
            position={[0, 0.45, 0]}
            size={isOpen ? 2.6 : 1.6}
            speed={0.5}
            color="#ffe099"
          />

          <group ref={lidRef} position={[0, 0.48, 0]}>
            <mesh>
              <boxGeometry args={[1.0, 0.18, 1.0]} />
              <meshStandardMaterial color="#9e2449" roughness={0.35} metalness={0.22} />
            </mesh>
            <mesh>
              <boxGeometry args={[1.02, 0.2, 0.18]} />
              <meshStandardMaterial
                color="#ffd79a"
                emissive="#f5b461"
                emissiveIntensity={0.75}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.18, 0.2, 1.02]} />
              <meshStandardMaterial
                color="#ffd79a"
                emissive="#f5b461"
                emissiveIntensity={0.75}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>

            {[
              { pos: [-0.14, 0.16, 0], rot: [0, 0, 0.45] },
              { pos: [0.14, 0.16, 0], rot: [0, 0, -0.45] },
              { pos: [0, 0.16, -0.14], rot: [-0.45, Math.PI / 2, 0] },
              { pos: [0, 0.16, 0.14], rot: [0.45, Math.PI / 2, 0] },
            ].map((loop, idx) => (
              <mesh
                key={idx}
                position={loop.pos as [number, number, number]}
                rotation={loop.rot as [number, number, number]}
              >
                <torusGeometry args={[0.125, 0.032, 10, 24]} />
                <meshStandardMaterial
                  color="#ffe4b5"
                  emissive="#ffb85c"
                  emissiveIntensity={1.1}
                  metalness={0.85}
                  roughness={0.18}
                />
              </mesh>
            ))}
          </group>

          {!hideLabel && (
            <Html center distanceFactor={9} position={[0, 1.08, 0]} zIndexRange={[5, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGift();
                }}
                className="cursor-pointer whitespace-nowrap rounded-full border border-amber-200/45 bg-[#1a0f2e]/85 px-3.5 py-1 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-rose-300/70"
              >
                🎁 {hovered ? 'Mở Hộp Quà Bí Mật' : 'Quà Giao Thừa 2027'}
              </button>
            </Html>
          )}
        </group>
      )}
    </group>
  );
}
