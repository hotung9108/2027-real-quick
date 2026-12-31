import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates a high-density skyscraper window grid texture tailored to a target floor count
 * so short buildings and tall skyscrapers both have crisp, realistically scaled windows.
 */
function createHighResWindowTexture(rows: number, cols: number, seedOffset: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#090617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;
    const padX = Math.max(1.5, cellW * 0.22);
    const padY = Math.max(1.5, cellH * 0.24);
    const palette = ['#ffe39f', '#fff4db', '#ffafc7', '#9ee8ff', '#ffd17a', '#e9d5ff'];

    for (let r = 0; r < rows; r++) {
      // Occasional dark mechanical floor band for realism
      if (rows > 20 && r > 0 && r % 11 === 0) continue;

      for (let c = 0; c < cols; c++) {
        const seed = Math.sin((r + seedOffset) * 23.17 + c * 11.13) * 43758.5453;
        const frac = seed - Math.floor(seed);
        if (frac > 0.36) {
          ctx.fillStyle = palette[Math.floor((frac * 100) % palette.length)];
          ctx.fillRect(
            c * cellW + padX,
            r * cellH + padY,
            cellW - padX * 2,
            cellH - padY * 2
          );
        } else {
          ctx.fillStyle = '#130d29';
          ctx.fillRect(
            c * cellW + padX,
            r * cellH + padY,
            cellW - padX * 2,
            cellH - padY * 2
          );
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function FerrisWheel({ position }: { position: [number, number, number] }) {
  const wheelRef = useRef<THREE.Group>(null);
  const cabins = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return { x: Math.cos(a) * 5.4, y: Math.sin(a) * 5.4, angle: a, idx: i };
    });
  }, []);

  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z += delta * 0.15;
    }
  });

  return (
    <group position={position} rotation={[0, -0.65, 0]}>
      <mesh position={[-1.85, 3.5, 0]} rotation={[0, 0, -0.26]}>
        <cylinderGeometry args={[0.14, 0.22, 7.4, 10]} />
        <meshStandardMaterial color="#1f1530" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[1.85, 3.5, 0]} rotation={[0, 0, 0.26]}>
        <cylinderGeometry args={[0.14, 0.22, 7.4, 10]} />
        <meshStandardMaterial color="#1f1530" metalness={0.6} roughness={0.4} />
      </mesh>

      <group ref={wheelRef} position={[0, 6.8, 0]}>
        <mesh>
          <torusGeometry args={[5.4, 0.1, 12, 56]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ff9ec4" emissiveIntensity={1.65} />
        </mesh>
        <mesh>
          <torusGeometry args={[3.7, 0.06, 10, 44]} />
          <meshStandardMaterial color="#9be7ff" emissive="#6dd5fa" emissiveIntensity={1.35} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshStandardMaterial color="#fff4d6" emissive="#ffb86c" emissiveIntensity={2.0} />
        </mesh>

        {cabins.map((c) => (
          <group key={c.idx}>
            <mesh rotation={[0, 0, c.angle]}>
              <boxGeometry args={[10.8, 0.035, 0.035]} />
              <meshStandardMaterial color="#ffe5b4" emissive="#ffb86c" emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[c.x, c.y, 0]}>
              <sphereGeometry args={[0.28, 12, 12]} />
              <meshStandardMaterial
                color="#fff3d6"
                emissive={c.idx % 2 === 0 ? '#ff8fb8' : '#ffd170'}
                emissiveIntensity={2.1}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function IlluminatedBridge({ position }: { position: [number, number, number] }) {
  const lampPositions = useMemo(() => Array.from({ length: 13 }, (_, i) => -12 + i * 2), []);

  const stayCables = useMemo(() => {
    const cables: { pos: [number, number, number]; rotZ: number; len: number }[] = [];
    for (const towerX of [-6.5, 6.5]) {
      for (const offset of [-4.5, -2.5, 2.5, 4.5]) {
        const dx = offset;
        const dy = 5.4;
        const len = Math.hypot(dx, dy);
        const rotZ = Math.atan2(dx, dy);
        cables.push({
          pos: [towerX + dx / 2, 1.55 + dy / 2, 0],
          rotZ: -rotZ,
          len,
        });
      }
    }
    return cables;
  }, []);

  return (
    <group position={position} rotation={[0, Math.PI / 2.25, 0]}>
      <mesh position={[0, 1.35, 0]}>
        <boxGeometry args={[26, 0.35, 2.2]} />
        <meshStandardMaterial color="#181029" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.54, 1.05]}>
        <boxGeometry args={[26, 0.07, 0.08]} />
        <meshStandardMaterial color="#ffd79e" emissive="#ffae5c" emissiveIntensity={1.8} />
      </mesh>
      <mesh position={[0, 1.54, -1.05]}>
        <boxGeometry args={[26, 0.07, 0.08]} />
        <meshStandardMaterial color="#ffd79e" emissive="#ffae5c" emissiveIntensity={1.8} />
      </mesh>

      {[-6.5, 6.5].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0, 0]}>
          <mesh position={[0, 3.8, 0.88]}>
            <boxGeometry args={[0.36, 7.6, 0.36]} />
            <meshStandardMaterial color="#27193d" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 3.8, -0.88]}>
            <boxGeometry args={[0.36, 7.6, 0.36]} />
            <meshStandardMaterial color="#27193d" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 7.4, 0]}>
            <boxGeometry args={[0.44, 0.3, 2.2]} />
            <meshStandardMaterial color="#ffd79e" emissive="#ff9ec4" emissiveIntensity={1.65} />
          </mesh>
        </group>
      ))}

      {/* Glowing Cable Stays */}
      {stayCables.map((c, idx) => (
        <group key={idx}>
          <mesh position={[c.pos[0], c.pos[1], 0.88]} rotation={[0, 0, c.rotZ]}>
            <cylinderGeometry args={[0.02, 0.02, c.len, 6]} />
            <meshStandardMaterial color="#ffd79e" emissive="#ffb86c" emissiveIntensity={1.1} />
          </mesh>
          <mesh position={[c.pos[0], c.pos[1], -0.88]} rotation={[0, 0, c.rotZ]}>
            <cylinderGeometry args={[0.02, 0.02, c.len, 6]} />
            <meshStandardMaterial color="#ffd79e" emissive="#ffb86c" emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}

      {lampPositions.map((xPos, idx) => (
        <mesh key={idx} position={[xPos, 1.95, 0.92]}>
          <sphereGeometry args={[0.085, 8, 8]} />
          <meshStandardMaterial color="#fff7d6" emissive="#ffc46b" emissiveIntensity={2.5} />
        </mesh>
      ))}
    </group>
  );
}

function DistantMountainRange() {
  const peaks = useMemo(() => {
    const count = 32;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const r = 64 + ((i * 7) % 4) * 3;
      const h = 11 + ((i * 13) % 6) * 3.2;
      const rad = 11 + ((i * 5) % 4) * 2.5;
      return {
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        h,
        rad,
      };
    });
  }, []);

  return (
    <group>
      {peaks.map((p, idx) => (
        <mesh key={idx} position={[p.x, p.h * 0.42, p.z]}>
          <coneGeometry args={[p.rad, p.h, 7]} />
          <meshStandardMaterial color="#100924" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function FestivalSkyBeams() {
  const beamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const origins: [number, number, number][] = [
    [-26, 0, -28],
    [26, 0, -28],
    [-32, 0, 12],
    [32, 0, 14],
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    beamRefs.current.forEach((beam, idx) => {
      if (!beam) return;
      beam.rotation.z = Math.sin(t * 0.42 + idx * 1.6) * 0.26;
      beam.rotation.x = Math.cos(t * 0.35 + idx * 1.1) * 0.14;
    });
  });

  return (
    <group>
      {origins.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh
            ref={(el) => {
              beamRefs.current[idx] = el;
            }}
            position={[0, 15, 0]}
          >
            <cylinderGeometry args={[1.9, 0.18, 30, 12, 1, true]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#ffd28a' : '#ff9ec7'}
              transparent
              opacity={0.055}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Animated dual-lane riverfront boulevard traffic light streaks (headlights & taillights)
 * cruising all around the 360° promenade.
 */
function BoulevardTraffic() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const cars = useMemo(() => {
    return Array.from({ length: 56 }, (_, i) => {
      const innerLane = i % 2 === 0;
      return {
        radius: innerLane ? 27.1 : 28.0,
        dir: innerLane ? 1 : -1,
        speed: 0.08 + ((i * 7) % 5) * 0.018,
        offset: (i / 56) * Math.PI * 2 + (i % 3) * 0.12,
        color: new THREE.Color(innerLane ? '#ffe6a3' : '#ff5c8a'),
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    cars.forEach((c, i) => {
      const angle = c.offset + t * c.speed * c.dir;
      dummy.position.set(Math.cos(angle) * c.radius, 0.24, Math.sin(angle) * c.radius);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(0.14, 0.09, 0.68);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, c.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, cars.length]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/**
 * Bustling 360° Riverwalk Promenade: fairy-light wrapped trees + festive riverside stalls/pavilions.
 */
function PromenadeLife() {
  const trees = useMemo(() => {
    const count = 28;
    const arr: { x: number; z: number; color: string; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.06;
      const x = Math.cos(a) * 25.8;
      const z = Math.sin(a) * 25.8;
      arr.push({
        x,
        z,
        color: i % 2 === 0 ? '#ffb3c6' : '#ffd98e',
        scale: 0.85 + (i % 3) * 0.14,
      });
    }
    return arr;
  }, []);

  const stalls = useMemo(() => {
    const count = 14;
    const arr: { x: number; z: number; rotY: number; awning: string }[] = [];
    const awnings = ['#ff6b9d', '#ffb86b', '#c792ea', '#6dd5fa'];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.18;
      arr.push({
        x: Math.cos(a) * 26.2,
        z: Math.sin(a) * 26.2,
        rotY: -a + Math.PI / 2,
        awning: awnings[i % awnings.length],
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {/* Boulevard Road Surface Accent Ring */}
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[26.7, 28.5, 72]} />
        <meshStandardMaterial color="#151029" roughness={0.75} />
      </mesh>

      {/* Fairy-Light Wrapped Riverwalk Trees */}
      {trees.map((t, idx) => (
        <group key={idx} position={[t.x, 0.1, t.z]} scale={t.scale}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.9, 6]} />
            <meshStandardMaterial color="#2c1a29" />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <dodecahedronGeometry args={[0.52, 1]} />
            <meshStandardMaterial
              color={t.color}
              emissive={t.color}
              emissiveIntensity={0.85}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Festive Riverside Night-Market Pavilions & Stalls */}
      {stalls.map((s, idx) => (
        <group key={idx} position={[s.x, 0.1, s.z]} rotation={[0, s.rotY, 0]}>
          {/* Warm Counter / Booth */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.25, 0.65, 0.78]} />
            <meshStandardMaterial color="#261738" roughness={0.7} />
          </mesh>
          {/* Glowing Interior Counter Light */}
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[1.05, 0.22, 0.58]} />
            <meshStandardMaterial color="#fff3d1" emissive="#ffc266" emissiveIntensity={1.8} />
          </mesh>
          {/* Colorful Festival Canopy Roof */}
          <mesh position={[0, 1.05, 0]}>
            <coneGeometry args={[0.92, 0.48, 4]} />
            <meshStandardMaterial color={s.awning} emissive={s.awning} emissiveIntensity={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

type ArchStyle = 'setback' | 'modern_led' | 'landmark';

export function SurroundingCity() {
  const texShort = useMemo(() => createHighResWindowTexture(12, 10, 1), []);
  const texMid = useMemo(() => createHighResWindowTexture(22, 12, 7), []);
  const texTall = useMemo(() => createHighResWindowTexture(34, 14, 19), []);

  useEffect(() => {
    return () => {
      texShort.dispose();
      texMid.dispose();
      texTall.dispose();
    };
  }, [texShort, texMid, texTall]);

  const buildings = useMemo(() => {
    const arr: {
      x: number;
      z: number;
      rotY: number;
      w: number;
      h: number;
      d: number;
      accent: string;
      style: ArchStyle;
      tier: 'short' | 'mid' | 'tall';
    }[] = [];

    const accents = ['#ffb86b', '#ff8fb8', '#9be7ff', '#ffd996', '#d8a8ff'];

    // Ring 1: Waterfront Mid-Rise & Boutique Towers (radius 30-35m)
    const ring1Count = 38;
    for (let i = 0; i < ring1Count; i++) {
      const angle = (i / ring1Count) * Math.PI * 2;
      const normAngle = Math.atan2(Math.sin(angle + Math.PI / 2), Math.cos(angle + Math.PI / 2));
      if (Math.abs(normAngle) < 0.16) continue;

      const radius = 30.5 + ((i * 7) % 4) * 1.4;
      const h = 4.6 + ((i * 13) % 7) * 1.5;
      const w = 2.4 + ((i * 5) % 3) * 0.7;
      const d = 2.2 + ((i * 11) % 3) * 0.65;
      const style: ArchStyle =
        i % 7 === 0 ? 'landmark' : i % 2 === 0 ? 'modern_led' : 'setback';

      arr.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotY: -angle + Math.PI / 2,
        w,
        h,
        d,
        accent: accents[i % accents.length],
        style,
        tier: h < 8 ? 'short' : 'mid',
      });
    }

    // Ring 2: Grand High-Rise Skyline (radius 40-49m)
    const ring2Count = 44;
    for (let i = 0; i < ring2Count; i++) {
      const angle = (i / ring2Count) * Math.PI * 2 + 0.07;
      const normAngle = Math.atan2(Math.sin(angle + Math.PI / 2), Math.cos(angle + Math.PI / 2));
      if (Math.abs(normAngle) < 0.11) continue;

      const radius = 40.5 + ((i * 11) % 5) * 1.85;
      const h = 8.5 + ((i * 17) % 9) * 1.85;
      const w = 2.9 + ((i * 7) % 4) * 0.85;
      const d = 2.8 + ((i * 3) % 3) * 0.8;
      const style: ArchStyle =
        i % 6 === 0 ? 'landmark' : i % 2 === 0 ? 'setback' : 'modern_led';

      arr.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotY: -angle + Math.PI / 2,
        w,
        h,
        d,
        accent: accents[(i + 2) % accents.length],
        style,
        tier: h > 14 ? 'tall' : 'mid',
      });
    }

    return arr;
  }, []);

  const promenadeLamps = useMemo(() => {
    const count = 48;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(a) * 25.2,
        z: Math.sin(a) * 25.2,
        idx: i,
      };
    });
  }, []);

  return (
    <group>
      {/* Distant 360° Mountain Silhouettes */}
      <DistantMountainRange />

      {/* Festival Sky Searchlight Beams */}
      <FestivalSkyBeams />

      {/* Circular Waterfront Seawall / Promenade Ring */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[24.5, 62, 72]} />
        <meshStandardMaterial color="#0c081b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[24.5, 25.0, 72]} />
        <meshStandardMaterial color="#ffcf8c" emissive="#ff9f59" emissiveIntensity={1.2} />
      </mesh>

      {/* Waterfront Streetlamps */}
      {promenadeLamps.map((lamp) => (
        <group key={lamp.idx} position={[lamp.x, 0, lamp.z]}>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 1.3, 6]} />
            <meshStandardMaterial color="#211633" />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.115, 8, 8]} />
            <meshStandardMaterial
              color="#fff5d6"
              emissive={lamp.idx % 3 === 0 ? '#ff9ec4' : '#ffc26b'}
              emissiveIntensity={2.2}
            />
          </mesh>
        </group>
      ))}

      {/* Bustling Riverwalk Trees, Stalls & Moving Boulevard Traffic */}
      <PromenadeLife />
      <BoulevardTraffic />

      {/* 360-degree Multi-Style Illuminated City */}
      {buildings.map((b, idx) => {
        const tex = b.tier === 'tall' ? texTall : b.tier === 'mid' ? texMid : texShort;

        if (b.style === 'landmark') {
          return (
            <group key={idx} position={[b.x, 0, b.z]} rotation={[0, b.rotY, 0]}>
              {/* Tapered Octagonal Landmark Skyscraper */}
              <mesh position={[0, b.h / 2, 0]}>
                <cylinderGeometry args={[b.w * 0.42, b.w * 0.56, b.h, 8]} />
                <meshStandardMaterial
                  color="#160f2e"
                  map={tex}
                  emissive="#ffffff"
                  emissiveMap={tex}
                  emissiveIntensity={1.0}
                  metalness={0.45}
                  roughness={0.35}
                />
              </mesh>
              {/* Glowing Mid & Top Rings */}
              <mesh position={[0, b.h * 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[b.w * 0.47, 0.06, 8, 16]} />
                <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.8} />
              </mesh>
              <mesh position={[0, b.h + 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[b.w * 0.41, 0.07, 8, 16]} />
                <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={2.0} />
              </mesh>
              {/* Spire */}
              <mesh position={[0, b.h + 1.1, 0]}>
                <cylinderGeometry args={[0.02, 0.09, 2.1, 6]} />
                <meshStandardMaterial color="#ffd79e" emissive={b.accent} emissiveIntensity={1.5} />
              </mesh>
            </group>
          );
        }

        if (b.style === 'setback') {
          const upperH = b.h * 0.28;
          const mainH = b.h * 0.72;
          return (
            <group key={idx} position={[b.x, 0, b.z]} rotation={[0, b.rotY, 0]}>
              {/* Main Tower */}
              <mesh position={[0, mainH / 2, 0]}>
                <boxGeometry args={[b.w, mainH, b.d]} />
                <meshStandardMaterial
                  color="#140e29"
                  map={tex}
                  emissive="#ffffff"
                  emissiveMap={tex}
                  emissiveIntensity={0.95}
                  roughness={0.55}
                  metalness={0.3}
                />
              </mesh>
              {/* Setback Upper Penthouse Tier */}
              <mesh position={[0, mainH + upperH / 2, 0]}>
                <boxGeometry args={[b.w * 0.68, upperH, b.d * 0.68]} />
                <meshStandardMaterial
                  color="#181132"
                  map={texShort}
                  emissive="#ffffff"
                  emissiveMap={texShort}
                  emissiveIntensity={1.0}
                  roughness={0.5}
                />
              </mesh>
              {/* Accent Trim */}
              <mesh position={[0, mainH + 0.04, 0]}>
                <boxGeometry args={[b.w * 0.96, 0.08, b.d * 0.96]} />
                <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.5} />
              </mesh>
              <mesh position={[0, b.h + 0.05, 0]}>
                <boxGeometry args={[b.w * 0.64, 0.09, b.d * 0.64]} />
                <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.8} />
              </mesh>
            </group>
          );
        }

        // Modern LED-edged Glass Tower
        return (
          <group key={idx} position={[b.x, b.h / 2 - 0.05, b.z]} rotation={[0, b.rotY, 0]}>
            <mesh>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial
                color="#140e29"
                map={tex}
                emissive="#ffffff"
                emissiveMap={tex}
                emissiveIntensity={0.95}
                roughness={0.5}
                metalness={0.35}
              />
            </mesh>
            {/* Vertical Neon/Gold Edge Strips facing the Lake */}
            <mesh position={[-b.w / 2 + 0.03, 0, b.d / 2 + 0.02]}>
              <boxGeometry args={[0.06, b.h * 0.96, 0.05]} />
              <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.7} />
            </mesh>
            <mesh position={[b.w / 2 - 0.03, 0, b.d / 2 + 0.02]}>
              <boxGeometry args={[0.06, b.h * 0.96, 0.05]} />
              <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.7} />
            </mesh>
            {/* Rooftop Crown */}
            <mesh position={[0, b.h / 2 + 0.05, 0]}>
              <boxGeometry args={[b.w * 0.94, 0.1, b.d * 0.94]} />
              <meshStandardMaterial color={b.accent} emissive={b.accent} emissiveIntensity={1.65} />
            </mesh>
          </group>
        );
      })}

      {/* Iconic Landmarks */}
      <FerrisWheel position={[22.5, 0, -17.5]} />
      <IlluminatedBridge position={[-22.5, 0, -8.5]} />
    </group>
  );
}
