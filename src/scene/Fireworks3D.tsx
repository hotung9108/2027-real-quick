import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';

export type FireworkShape = 'chrysanthemum' | 'heart' | 'willow' | 'ring';

export interface FireworksHandle {
  launchAt: (target?: [number, number, number], shape?: FireworkShape) => void;
  launchHeartSalvo: () => void;
}

interface Fireworks3DProps {
  isCelebrating: boolean;
}

interface Particle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
  drag: number;
  gravity: number;
}

interface Rocket {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  targetY: number;
  color: THREE.Color;
  shape: FireworkShape;
}

const MAX_PARTICLES = 2400;
const PALETTE = ['#ffd180', '#ff8fb1', '#c49bff', '#80e5ff', '#ffe599', '#ff6f91', '#9bf6ff'];

export const Fireworks3D = forwardRef<FireworksHandle, Fireworks3DProps>(
  ({ isCelebrating }, ref) => {
    const rocketsRef = useRef<Rocket[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const autoTimerRef = useRef(0);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const rocketMeshRef = useRef<THREE.InstancedMesh>(null);

    useMemo(() => {
      if (particlesRef.current.length === 0) {
        for (let i = 0; i < MAX_PARTICLES; i++) {
          particlesRef.current.push({
            active: false,
            pos: new THREE.Vector3(),
            vel: new THREE.Vector3(),
            color: new THREE.Color('#ffd180'),
            life: 0,
            maxLife: 1.5,
            drag: 0.965,
            gravity: -2.4,
          });
        }
      }
    }, []);

    const spawnBurst = (origin: THREE.Vector3, baseColor: THREE.Color, shape: FireworkShape) => {
      soundEngine.playFireworkBurst(shape === 'heart' ? 1.15 : 0.95);
      const pool = particlesRef.current;
      const count = shape === 'heart' ? 120 : shape === 'ring' ? 90 : 105;
      let spawned = 0;

      for (let i = 0; i < pool.length && spawned < count; i++) {
        const p = pool[i];
        if (p.active) continue;

        p.active = true;
        p.pos.copy(origin);
        p.life = 0;

        if (shape === 'heart') {
          const t = (spawned / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy =
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t);
          const scale = 0.25 + Math.random() * 0.04;
          p.vel.set(hx * scale, hy * scale, (Math.random() - 0.5) * 1.4);
          p.maxLife = 1.9 + Math.random() * 0.4;
          p.drag = 0.955;
          p.gravity = -1.2;
          p.color.set('#ff6f91').lerp(new THREE.Color('#ffd1dc'), Math.random() * 0.45);
        } else if (shape === 'ring') {
          const angle = (spawned / count) * Math.PI * 2;
          const speed = 5.6 + Math.random() * 0.8;
          p.vel.set(Math.cos(angle) * speed, Math.sin(angle) * speed * 0.9, (Math.random() - 0.5) * 1.2);
          p.maxLife = 1.6 + Math.random() * 0.4;
          p.drag = 0.958;
          p.gravity = -1.8;
          p.color.copy(baseColor).offsetHSL((spawned / count) * 0.18, 0, 0.08);
        } else if (shape === 'willow') {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 3.2 + Math.random() * 3.8;
          p.vel.set(
            speed * Math.sin(phi) * Math.cos(theta),
            speed * Math.cos(phi) + 1.2,
            speed * Math.sin(phi) * Math.sin(theta)
          );
          p.maxLife = 2.2 + Math.random() * 0.7;
          p.drag = 0.94;
          p.gravity = -3.4;
          p.color.set('#ffe29a').lerp(new THREE.Color('#ffb36b'), Math.random() * 0.5);
        } else {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 4.2 + Math.random() * 4.6;
          p.vel.set(
            speed * Math.sin(phi) * Math.cos(theta),
            speed * Math.cos(phi),
            speed * Math.sin(phi) * Math.sin(theta)
          );
          p.maxLife = 1.5 + Math.random() * 0.6;
          p.drag = 0.96;
          p.gravity = -2.3;
          p.color.copy(baseColor).offsetHSL((Math.random() - 0.5) * 0.08, 0, (Math.random() - 0.5) * 0.12);
        }

        spawned++;
      }
    };

    const launchAt = (target?: [number, number, number], shape?: FireworkShape) => {
      const tx = target ? target[0] : (Math.random() - 0.5) * 20;
      const ty = target ? Math.max(4.5, Math.min(13.5, target[1])) : 6.5 + Math.random() * 5.0;
      const tz = target ? target[2] : -8 - Math.random() * 12;

      const r = Math.random();
      const chosenShape: FireworkShape =
        shape ??
        (r < 0.25 ? 'heart' : r < 0.5 ? 'ring' : r < 0.78 ? 'chrysanthemum' : 'willow');

      const startX = tx * 0.45 + (Math.random() - 0.5) * 2.5;
      const startZ = tz;
      const startPos = new THREE.Vector3(startX, 0.1, startZ);
      const velocityY = 10.5 + Math.random() * 2.5;
      const timeToPeak = Math.max(0.45, (ty - 0.1) / velocityY);
      const velocityX = (tx - startX) / timeToPeak;

      const hex = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      rocketsRef.current.push({
        pos: startPos,
        vel: new THREE.Vector3(velocityX, velocityY, 0),
        targetY: ty,
        color: new THREE.Color(hex),
        shape: chosenShape,
      });

      soundEngine.playFireworkLaunch();
    };

    useImperativeHandle(ref, () => ({
      launchAt,
      launchHeartSalvo: () => {
        launchAt([-3.8, 8.8, -11], 'heart');
        window.setTimeout(() => launchAt([3.8, 9.2, -11], 'heart'), 220);
        window.setTimeout(() => launchAt([0, 10.6, -12], 'heart'), 450);
      },
    }));

    useEffect(() => {
      const timer = window.setTimeout(() => {
        launchAt([0, 8.8, -12], 'heart');
      }, 750);
      return () => window.clearTimeout(timer);
    }, []);

    useFrame((_, rawDelta) => {
      const dt = Math.min(rawDelta, 0.05);

      autoTimerRef.current += dt;
      const interval = isCelebrating ? 0.7 : 2.1;
      if (autoTimerRef.current >= interval) {
        autoTimerRef.current = 0;
        launchAt();
      }

      const remainingRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.pos.addScaledVector(r.vel, dt);
        r.vel.y -= 1.5 * dt;
        if (r.pos.y >= r.targetY || r.vel.y <= 0.8) {
          spawnBurst(r.pos, r.color, r.shape);
        } else {
          remainingRockets.push(r);
        }
      }
      rocketsRef.current = remainingRockets;

      if (rocketMeshRef.current) {
        const rMesh = rocketMeshRef.current;
        for (let i = 0; i < 32; i++) {
          const r = rocketsRef.current[i];
          if (r) {
            dummy.position.copy(r.pos);
            dummy.scale.setScalar(1);
            dummy.updateMatrix();
            rMesh.setMatrixAt(i, dummy.matrix);
            rMesh.setColorAt(i, r.color);
          } else {
            dummy.position.set(0, -100, 0);
            dummy.scale.setScalar(0);
            dummy.updateMatrix();
            rMesh.setMatrixAt(i, dummy.matrix);
          }
        }
        rMesh.instanceMatrix.needsUpdate = true;
        if (rMesh.instanceColor) rMesh.instanceColor.needsUpdate = true;
      }

      if (meshRef.current) {
        const pMesh = meshRef.current;
        const pool = particlesRef.current;
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const p = pool[i];
          if (p.active) {
            p.life += dt;
            if (p.life >= p.maxLife) {
              p.active = false;
              dummy.position.set(0, -100, 0);
              dummy.scale.setScalar(0);
            } else {
              p.vel.multiplyScalar(Math.pow(p.drag, dt * 60));
              p.vel.y += p.gravity * dt;
              p.pos.addScaledVector(p.vel, dt);

              const fade = 1 - p.life / p.maxLife;
              const size = Math.max(0.01, fade * 1.18);
              dummy.position.copy(p.pos);
              dummy.scale.setScalar(size);
              pMesh.setColorAt(i, p.color);
            }
          } else {
            dummy.position.set(0, -100, 0);
            dummy.scale.setScalar(0);
          }
          dummy.updateMatrix();
          pMesh.setMatrixAt(i, dummy.matrix);
        }
        pMesh.instanceMatrix.needsUpdate = true;
        if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
      }
    });

    const handleSkyClick = (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      const pt = e.point;
      launchAt([pt.x, Math.max(4.8, pt.y), pt.z]);
    };

    return (
      <group>
        <mesh position={[0, 8, -12]} onClick={handleSkyClick}>
          <planeGeometry args={[64, 30]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <instancedMesh ref={rocketMeshRef} args={[undefined, undefined, 32]} frustumCulled={false}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PARTICLES]} frustumCulled={false}>
          <sphereGeometry args={[0.075, 6, 6]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>
    );
  }
);

Fireworks3D.displayName = 'Fireworks3D';
