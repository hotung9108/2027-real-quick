import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SurroundingCity } from './SurroundingCity';

function BlossomTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const petalsRef = useRef<THREE.InstancedMesh>(null);
  const fallingRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Graceful curved trunk and organic branches via CatmullRomCurve3
  const branchGeometries = useMemo(() => {
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(-0.08, 0.9, 0.05),
      new THREE.Vector3(0.06, 1.7, -0.04),
      new THREE.Vector3(0.02, 2.35, 0.02),
    ]);
    const branch1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 1.45, -0.02),
      new THREE.Vector3(-0.55, 1.95, 0.25),
      new THREE.Vector3(-1.25, 2.35, 0.45),
    ]);
    const branch2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 1.65, -0.02),
      new THREE.Vector3(0.65, 2.15, -0.2),
      new THREE.Vector3(1.35, 2.55, -0.35),
    ]);
    const branch3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 1.95, 0.01),
      new THREE.Vector3(0.18, 2.5, 0.68),
      new THREE.Vector3(0.32, 2.85, 1.15),
    ]);
    const branch4 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.01, 2.05, 0.0),
      new THREE.Vector3(-0.35, 2.65, -0.55),
      new THREE.Vector3(-0.68, 3.05, -0.95),
    ]);

    return [
      new THREE.TubeGeometry(trunkCurve, 18, 0.14, 10, false),
      new THREE.TubeGeometry(branch1, 14, 0.065, 8, false),
      new THREE.TubeGeometry(branch2, 14, 0.065, 8, false),
      new THREE.TubeGeometry(branch3, 12, 0.052, 8, false),
      new THREE.TubeGeometry(branch4, 12, 0.052, 8, false),
    ];
  }, []);

  useEffect(() => {
    return () => {
      branchGeometries.forEach((g) => g.dispose());
    };
  }, [branchGeometries]);

  const blossoms = useMemo(() => {
    const arr: { pos: [number, number, number]; size: number; color: string }[] = [];
    const colors = ['#ffe0eb', '#ffb8cf', '#ff9ebb', '#fff0f5', '#ffd8be'];
    const centers: [number, number, number][] = [
      [-1.15, 2.45, 0.42],
      [1.25, 2.6, -0.32],
      [0.32, 2.95, 1.05],
      [-0.62, 3.05, -0.88],
      [0.05, 2.8, 0.05],
    ];

    centers.forEach((center, cIdx) => {
      for (let i = 0; i < 34; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 0.2 + Math.random() * 0.72;
        arr.push({
          pos: [
            center[0] + r * Math.sin(phi) * Math.cos(theta),
            center[1] + r * Math.cos(phi) * 0.65,
            center[2] + r * Math.sin(phi) * Math.sin(theta),
          ],
          size: 0.08 + Math.random() * 0.08,
          color: colors[(cIdx * 7 + i) % colors.length],
        });
      }
    });
    return arr;
  }, []);

  const fallingData = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => ({
      x: (Math.random() - 0.5) * 4.4,
      y: 0.5 + Math.random() * 3.5,
      z: (Math.random() - 0.5) * 4.4,
      speed: 0.22 + Math.random() * 0.32,
      phase: i * 0.7,
    }));
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (petalsRef.current) {
      blossoms.forEach((b, i) => {
        dummy.position.set(
          b.pos[0] + Math.sin(t * 0.8 + i) * 0.025,
          b.pos[1] + Math.cos(t * 0.9 + i) * 0.025,
          b.pos[2]
        );
        dummy.scale.setScalar(b.size);
        dummy.updateMatrix();
        petalsRef.current!.setMatrixAt(i, dummy.matrix);
        petalsRef.current!.setColorAt(i, new THREE.Color(b.color));
      });
      petalsRef.current.instanceMatrix.needsUpdate = true;
      if (petalsRef.current.instanceColor) petalsRef.current.instanceColor.needsUpdate = true;
    }

    if (fallingRef.current) {
      fallingData.forEach((p, i) => {
        p.y -= p.speed * delta;
        if (p.y < 0.06) p.y = 3.6;
        dummy.position.set(
          p.x + Math.sin(t * 1.1 + p.phase) * 0.3,
          p.y,
          p.z + Math.cos(t * 0.9 + p.phase) * 0.3
        );
        dummy.rotation.set(t + p.phase, t * 0.8, p.phase);
        dummy.scale.set(0.075, 0.075, 0.075);
        dummy.updateMatrix();
        fallingRef.current!.setMatrixAt(i, dummy.matrix);
      });
      fallingRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const miniLanterns: [number, number, number][] = [
    [-1.18, 2.08, 0.42],
    [1.22, 2.24, -0.32],
    [0.32, 2.52, 1.04],
  ];

  return (
    <group position={position} scale={scale}>
      {/* Sculpted Stone & Gold Planter */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[1.15, 1.35, 0.24, 28]} />
        <meshStandardMaterial color="#1f142b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.14, 32]} />
        <meshStandardMaterial color="#ffd79e" emissive="#ffae63" emissiveIntensity={1.1} />
      </mesh>

      {/* Organic Curved Trunk & Branches */}
      {branchGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#361f2b" roughness={0.88} />
        </mesh>
      ))}

      {/* Soft Layered Sakura Blossom Canopy */}
      <instancedMesh ref={petalsRef} args={[undefined, undefined, blossoms.length]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          emissive="#ff85ad"
          emissiveIntensity={0.62}
          roughness={0.5}
        />
      </instancedMesh>

      {/* Miniature Lucky Lanterns Hanging from Branches */}
      {miniLanterns.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.26, 6]} />
            <meshStandardMaterial color="#ffd79a" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#ff4d6d" emissive="#ff3355" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Thin Drifting Petals */}
      <instancedMesh ref={fallingRef} args={[undefined, undefined, fallingData.length]}>
        <planeGeometry args={[1, 0.65]} />
        <meshStandardMaterial
          color="#ffc2d4"
          emissive="#ff8fab"
          emissiveIntensity={0.9}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      <pointLight position={[0, 2.6, 0]} color="#ff9ec4" intensity={1.9} distance={7.5} />
    </group>
  );
}

function WaterLanterns() {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const lanterns = useMemo(
    () => [
      { pos: [-3.8, 0.04, 1.4], speed: 0.7, phase: 0.2 },
      { pos: [3.9, 0.04, 0.6], speed: 0.6, phase: 1.1 },
      { pos: [-5.4, 0.04, -2.8], speed: 0.8, phase: 2.0 },
      { pos: [5.2, 0.04, -3.4], speed: 0.65, phase: 2.9 },
      { pos: [-2.8, 0.04, -4.8], speed: 0.75, phase: 3.7 },
      { pos: [2.9, 0.04, -5.2], speed: 0.7, phase: 4.3 },
      { pos: [-7.2, 0.04, -6.5], speed: 0.55, phase: 5.1 },
      { pos: [7.4, 0.04, -6.2], speed: 0.62, phase: 0.9 },
      { pos: [-1.4, 0.04, -7.8], speed: 0.68, phase: 1.8 },
      { pos: [1.6, 0.04, -8.2], speed: 0.72, phase: 2.6 },
      { pos: [-4.5, 0.04, 4.2], speed: 0.64, phase: 3.4 },
      { pos: [4.6, 0.04, 4.1], speed: 0.69, phase: 4.9 },
      { pos: [-9.2, 0.04, -1.5], speed: 0.61, phase: 0.5 },
      { pos: [9.4, 0.04, -1.8], speed: 0.66, phase: 1.6 },
      { pos: [-11.5, 0.04, -5.4], speed: 0.58, phase: 2.3 },
      { pos: [11.2, 0.04, -5.8], speed: 0.63, phase: 3.1 },
      { pos: [-8.4, 0.04, 3.6], speed: 0.71, phase: 4.0 },
      { pos: [8.6, 0.04, 3.4], speed: 0.59, phase: 4.7 },
      { pos: [-6.4, 0.04, -10.5], speed: 0.67, phase: 1.3 },
      { pos: [6.5, 0.04, -10.8], speed: 0.64, phase: 2.8 },
      { pos: [-12.8, 0.04, 1.8], speed: 0.6, phase: 3.9 },
      { pos: [12.9, 0.04, 2.1], speed: 0.65, phase: 5.4 },
      { pos: [-3.5, 0.04, -12.6], speed: 0.7, phase: 0.8 },
      { pos: [3.7, 0.04, -12.4], speed: 0.68, phase: 2.1 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    lanterns.forEach((l, idx) => {
      const g = groupRefs.current[idx];
      if (!g) return;
      g.position.y = l.pos[1] + Math.sin(t * l.speed + l.phase) * 0.035;
      g.position.x = l.pos[0] + Math.sin(t * 0.25 + l.phase) * 0.22;
      g.rotation.y = t * 0.18 + l.phase;
    });
  });

  return (
    <group>
      {lanterns.map((l, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={l.pos as [number, number, number]}
        >
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.26, 0.2, 0.05, 8]} />
            <meshStandardMaterial color="#3d1e38" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.12, 8, 1, true]} />
            <meshStandardMaterial
              color="#ff9ebb"
              emissive="#ff6b9d"
              emissiveIntensity={0.85}
              side={THREE.DoubleSide}
              transparent
              opacity={0.88}
            />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#fff7d6" emissive="#ffb347" emissiveIntensity={3.0} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function LoveArchAndGarlands() {
  const bulbs = useMemo(() => {
    const pts: [number, number, number][] = [];
    const count = 19;
    for (let i = 0; i < count; i++) {
      const angle = (i / (count - 1)) * Math.PI;
      pts.push([Math.cos(angle) * 2.1, 2.35 + Math.sin(angle) * 1.55, 0]);
    }
    return pts;
  }, []);

  return (
    <group position={[0, 0.1, 4.7]}>
      <mesh position={[-2.1, 1.2, 0]}>
        <cylinderGeometry args={[0.075, 0.095, 2.4, 12]} />
        <meshStandardMaterial color="#2b1b38" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[2.1, 1.2, 0]}>
        <cylinderGeometry args={[0.075, 0.095, 2.4, 12]} />
        <meshStandardMaterial color="#2b1b38" metalness={0.4} roughness={0.5} />
      </mesh>

      <mesh position={[0, 2.35, 0]}>
        <torusGeometry args={[2.1, 0.055, 12, 48, Math.PI]} />
        <meshStandardMaterial
          color="#ffd79e"
          emissive="#ffae63"
          emissiveIntensity={1.25}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {bulbs.map((b, idx) => (
        <mesh key={idx} position={b}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial
            color="#fff7e0"
            emissive={idx % 2 === 0 ? '#ffc46b' : '#ff8fb8'}
            emissiveIntensity={2.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function ShootingStars() {
  const starRef = useRef<THREE.Mesh>(null);
  const state = useRef({ active: false, timer: 2.5, x: -18, y: 16, z: -26, vx: 18, vy: -6 });

  useFrame((_, delta) => {
    const s = state.current;
    if (!s.active) {
      s.timer -= delta;
      if (s.timer <= 0) {
        s.active = true;
        s.x = -22 + Math.random() * 14;
        s.y = 14 + Math.random() * 6;
        s.z = -28 - Math.random() * 10;
        s.vx = 18 + Math.random() * 8;
        s.vy = -(5 + Math.random() * 4);
      }
    } else if (starRef.current) {
      s.x += s.vx * delta;
      s.y += s.vy * delta;
      starRef.current.position.set(s.x, s.y, s.z);
      starRef.current.visible = true;
      if (s.x > 24 || s.y < 3) {
        s.active = false;
        s.timer = 3.5 + Math.random() * 4.5;
        starRef.current.visible = false;
      }
    }
  });

  return (
    <mesh ref={starRef} visible={false} rotation={[0, 0, -0.32]}>
      <boxGeometry args={[2.2, 0.045, 0.045]} />
      <meshBasicMaterial color="#fff3d1" toneMapped={false} />
    </mesh>
  );
}

function GlidingLanternBoats() {
  const boatRefs = useRef<(THREE.Group | null)[]>([]);
  const boats = useMemo(
    () => [
      { radius: 11.8, speed: 0.058, offset: 0.4, dir: 1, lanternColor: '#ff9ebb' },
      { radius: 14.5, speed: 0.046, offset: 1.9, dir: -1, lanternColor: '#ffc978' },
      { radius: 16.2, speed: 0.05, offset: 3.4, dir: 1, lanternColor: '#ffa8d2' },
      { radius: 13.0, speed: 0.052, offset: 4.6, dir: -1, lanternColor: '#ffd68a' },
      { radius: 17.4, speed: 0.042, offset: 5.5, dir: 1, lanternColor: '#ff8fb8' },
      { radius: 15.1, speed: 0.048, offset: 2.7, dir: -1, lanternColor: '#9ee8ff' },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    boats.forEach((b, idx) => {
      const g = boatRefs.current[idx];
      if (!g) return;
      const angle = b.offset + t * b.speed * b.dir;
      const x = Math.cos(angle) * b.radius;
      const z = Math.sin(angle) * b.radius - 1.5;
      g.position.set(x, 0.06 + Math.sin(t * 1.4 + idx) * 0.025, z);
      g.rotation.y = -angle + (b.dir > 0 ? 0 : Math.PI);
      g.rotation.z = Math.sin(t * 1.2 + idx) * 0.03;
    });
  });

  return (
    <group>
      {boats.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            boatRefs.current[idx] = el;
          }}
        >
          <mesh position={[0, 0.06, 0]} scale={[0.42, 0.22, 1.35]}>
            <sphereGeometry args={[0.8, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
            <meshStandardMaterial color="#2c1829" roughness={0.75} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.22, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.68, 10, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#42263a" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.34, 0.72]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.52, 6]} />
            <meshStandardMaterial color="#3b2333" />
          </mesh>
          <mesh position={[0, 0.54, 0.8]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              color="#fff4db"
              emissive={b.lanternColor}
              emissiveIntensity={2.6}
            />
          </mesh>
          <pointLight position={[0, 0.55, 0.8]} color={b.lanternColor} intensity={1.3} distance={4.2} />
        </group>
      ))}
    </group>
  );
}

/**
 * Two festive Double-Decker Illuminated River Cruise Ships gliding slowly along the outer channel.
 */
function RiverCruiseBoats() {
  const cruiseRefs = useRef<(THREE.Group | null)[]>([]);
  const cruises = useMemo(
    () => [
      { radius: 19.6, speed: 0.028, offset: -0.9, dir: 1, accent: '#ffd280' },
      { radius: 20.8, speed: 0.024, offset: 2.3, dir: -1, accent: '#ff9ec7' },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    cruises.forEach((c, idx) => {
      const g = cruiseRefs.current[idx];
      if (!g) return;
      const angle = c.offset + t * c.speed * c.dir;
      g.position.set(
        Math.cos(angle) * c.radius,
        0.08 + Math.sin(t * 0.9 + idx) * 0.02,
        Math.sin(angle) * c.radius
      );
      g.rotation.y = -angle + (c.dir > 0 ? 0 : Math.PI);
    });
  });

  const roofBulbs = [-1.1, -0.55, 0, 0.55, 1.1];

  return (
    <group>
      {cruises.map((c, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cruiseRefs.current[idx] = el;
          }}
        >
          {/* Main Hull */}
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[1.15, 0.34, 3.4]} />
            <meshStandardMaterial color="#1d1330" roughness={0.55} metalness={0.3} />
          </mesh>
          {/* Tapered Bow */}
          <mesh position={[0, 0.16, 1.95]} rotation={[Math.PI / 2, Math.PI / 4, 0]}>
            <coneGeometry args={[0.81, 0.75, 4]} />
            <meshStandardMaterial color="#1d1330" roughness={0.55} />
          </mesh>
          {/* Deck 1 Illuminated Dining Cabin */}
          <mesh position={[0, 0.48, -0.1]}>
            <boxGeometry args={[0.96, 0.32, 2.5]} />
            <meshStandardMaterial color="#fff3d1" emissive="#ffc46b" emissiveIntensity={1.55} />
          </mesh>
          {/* Deck 2 Upper Lounge */}
          <mesh position={[0, 0.8, -0.2]}>
            <boxGeometry args={[0.82, 0.28, 1.85]} />
            <meshStandardMaterial color="#ffe4f2" emissive={c.accent} emissiveIntensity={1.45} />
          </mesh>
          {/* Upper Canopy Roof Trim */}
          <mesh position={[0, 0.97, -0.2]}>
            <boxGeometry args={[0.88, 0.06, 1.95]} />
            <meshStandardMaterial color="#2a1b3d" />
          </mesh>
          {/* Festive Rooftop Fairy Bulbs */}
          {roofBulbs.map((zPos, bIdx) => (
            <mesh key={bIdx} position={[0, 1.06, zPos - 0.2]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial
                color="#fff6e0"
                emissive={bIdx % 2 === 0 ? '#ffd17a' : '#ff8fb8'}
                emissiveIntensity={2.4}
              />
            </mesh>
          ))}
          <pointLight position={[0, 0.9, 0]} color={c.accent} intensity={2.2} distance={7} />
        </group>
      ))}
    </group>
  );
}

/**
 * Twin Musical Dancing Water Fountains flanking the lake center.
 */
function GlowingFountains() {
  const leftRef = useRef<THREE.InstancedMesh>(null);
  const rightRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const droplets = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const jet = i % 8;
      const angle = (jet / 8) * Math.PI * 2;
      return {
        angle,
        phase: (i / 48) * Math.PI * 2,
        speed: 1.25 + (i % 4) * 0.15,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 0.75 + Math.sin(t * 1.8) * 0.28;

    [leftRef.current, rightRef.current].forEach((mesh, sideIdx) => {
      if (!mesh) return;
      droplets.forEach((d, i) => {
        const progress = ((t * d.speed + d.phase) % 1.0);
        // Parabolic fountain arc outward from nozzle ring
        const r = 0.25 + progress * 1.45;
        const y = Math.sin(progress * Math.PI) * (2.35 * pulse);
        dummy.position.set(Math.cos(d.angle) * r, 0.08 + y, Math.sin(d.angle) * r);
        const s = 0.065 * (1 - progress * 0.45);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(
          i,
          new THREE.Color(i % 2 === 0 ? '#ffe29e' : sideIdx === 0 ? '#ff9ec7' : '#9ee8ff')
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  });

  return (
    <group>
      {([-10.5, 10.5] as const).map((xPos, idx) => (
        <group key={idx} position={[xPos, 0.03, -11.5]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.52, 24]} />
            <meshStandardMaterial color="#ffd79e" emissive="#ffb86c" emissiveIntensity={1.6} />
          </mesh>
          <instancedMesh
            ref={idx === 0 ? leftRef : rightRef}
            args={[undefined, undefined, droplets.length]}
          >
            <sphereGeometry args={[1, 6, 6]} />
            <meshBasicMaterial toneMapped={false} />
          </instancedMesh>
        </group>
      ))}
    </group>
  );
}

export function FestiveDetails() {
  return (
    <group>
      <LoveArchAndGarlands />
      <BlossomTree position={[-4.1, 0, 1.9]} scale={0.95} />
      <BlossomTree position={[4.1, 0, 1.9]} scale={0.95} />
      <WaterLanterns />
      <GlidingLanternBoats />
      <RiverCruiseBoats />
      <GlowingFountains />
      <SurroundingCity />
      <ShootingStars />
    </group>
  );
}
