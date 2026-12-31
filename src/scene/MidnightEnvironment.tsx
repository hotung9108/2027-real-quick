import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { FestiveDetails } from './FestiveDetails';

/**
 * Generates a tileable normal-map texture for subtle lake surface ripples
 * so reflections of city lights, fireworks, and lanterns shimmer naturally.
 */
function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        // Tileable multi-frequency wave derivatives
        const dx =
          Math.cos(u * 3 + v * 2) * 0.45 +
          Math.cos(u * 7 - v * 4) * 0.25 +
          Math.sin(u * 11 + v * 9) * 0.15;
        const dy =
          Math.cos(v * 4 + u * 2) * 0.45 +
          Math.sin(v * 8 - u * 3) * 0.25 +
          Math.cos(v * 12 + u * 6) * 0.15;

        const idx = (y * size + x) * 4;
        data[idx] = Math.floor((dx * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.floor((dy * 0.5 + 0.5) * 255);
        data[idx + 2] = 235;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(32, 32);
  return tex;
}

function PierCatenaryGarlands() {
  const postZ = [-2.6, -0.9, 0.8, 2.5];

  const { cableGeometries, bulbs } = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    const bulbPositions: [number, number, number][] = [];

    for (const sideX of [-2.08, 2.08]) {
      for (let i = 0; i < postZ.length - 1; i++) {
        const zStart = postZ[i];
        const zEnd = postZ[i + 1];
        const pts: THREE.Vector3[] = [];
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const z = THREE.MathUtils.lerp(zStart, zEnd, t);
          // Natural parabolic sag between posts
          const sag = Math.sin(t * Math.PI) * 0.18;
          const y = 0.72 - sag;
          pts.push(new THREE.Vector3(sideX, y, z));
          if (s > 0 && s < steps && s % 2 === 0) {
            bulbPositions.push([sideX, y - 0.035, z]);
          }
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        geos.push(new THREE.TubeGeometry(curve, 12, 0.01, 6, false));
      }
    }
    return { cableGeometries: geos, bulbs: bulbPositions };
  }, []);

  useEffect(() => {
    return () => {
      cableGeometries.forEach((g) => g.dispose());
    };
  }, [cableGeometries]);

  return (
    <group>
      {cableGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#1e1329" roughness={0.7} />
        </mesh>
      ))}
      {bulbs.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshStandardMaterial
            color="#fff6e0"
            emissive={idx % 3 === 0 ? '#ff9ec4' : '#ffc266'}
            emissiveIntensity={2.5}
          />
        </mesh>
      ))}
    </group>
  );
}

export function MidnightEnvironment({ isMobile = false }: { isMobile?: boolean }) {
  const auroraRef = useRef<THREE.Mesh>(null);
  const waterNormal = useMemo(() => createWaterNormalTexture(), []);
  const waterNormalScale = useMemo(() => new THREE.Vector2(0.18, 0.18), []);

  useEffect(() => {
    return () => {
      waterNormal.dispose();
    };
  }, [waterNormal]);

  const skyDomeUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#04020e') },
      uMidColor: { value: new THREE.Color('#12092c') },
      uHorizonColor: { value: new THREE.Color('#2e133d') },
      uGlowColor: { value: new THREE.Color('#4d1c3d') },
    }),
    []
  );

  const auroraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#3b185f') },
      uColorB: { value: new THREE.Color('#a12568') },
      uColorC: { value: new THREE.Color('#fec260') },
    }),
    []
  );

  useFrame((_, delta) => {
    auroraUniforms.uTime.value += delta * 0.35;
    waterNormal.offset.x = (waterNormal.offset.x + delta * 0.018) % 1;
    waterNormal.offset.y = (waterNormal.offset.y + delta * 0.024) % 1;
  });

  const planks = useMemo(() => Array.from({ length: 15 }, (_, i) => -2.8 + i * 0.4), []);
  const postZ = [-2.6, -0.9, 0.8, 2.5];

  return (
    <group>
      {/* Rich Twilight-Midnight Gradient Sky Dome */}
      <mesh>
        <sphereGeometry args={[128, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          uniforms={skyDomeUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            varying vec3 vWorldPos;
            uniform vec3 uTopColor;
            uniform vec3 uMidColor;
            uniform vec3 uHorizonColor;
            uniform vec3 uGlowColor;
            void main() {
              float h = normalize(vWorldPos).y;
              float upper = smoothstep(0.0, 0.58, max(h, 0.0));
              float lower = smoothstep(0.0, 0.22, max(h, 0.0));
              vec3 col = mix(uHorizonColor, uMidColor, lower);
              col = mix(col, uTopColor, upper);
              float horizonBand = exp(-abs(h - 0.03) * 16.0);
              col = mix(col, uGlowColor, horizonBand * 0.55);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Deep Starfield */}
      <Stars radius={95} depth={50} count={isMobile ? 1800 : 4500} factor={4.1} saturation={0.45} fade speed={0.7} />

      {/* Warm Romantic Fireflies / Stardust */}
      <Sparkles
        count={isMobile ? 60 : 140}
        scale={[26, 8, 22]}
        position={[0, 2.8, -3]}
        size={2.3}
        speed={0.38}
        opacity={0.75}
        color="#ffd7a3"
      />

      {/* High Celestial Crescent Moon (far behind mountains & skyline, single-pass shader) */}
      <mesh position={[-32, 42, -92]} rotation={[0.15, 0.32, 0]}>
        <planeGeometry args={[13, 13]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          fog={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            void main() {
              vec2 p = (vUv - 0.5) * 2.0;
              float r = length(p);
              // Main moon disc
              float outerDisc = 1.0 - smoothstep(0.42, 0.45, r);
              // Offset shadow circle to carve a crisp crescent without dark occlusion artifacts
              float innerCut = 1.0 - smoothstep(0.36, 0.40, length(p - vec2(0.17, 0.11)));
              float crescent = clamp(outerDisc - innerCut, 0.0, 1.0);
              // Soft atmospheric lunar halo
              float halo = exp(-r * 3.4) * 0.42;
              vec3 moonCol = vec3(1.0, 0.95, 0.82) * (crescent * 1.85 + halo);
              float alpha = clamp(crescent + halo, 0.0, 1.0);
              gl_FragColor = vec4(moonCol, alpha);
            }
          `}
        />
      </mesh>

      {/* Dual-Ribbon Aurora Shader in the Night Sky */}
      <mesh ref={auroraRef} position={[0, 15, -42]} rotation={[0.16, 0, 0]}>
        <planeGeometry args={[102, 26, 36, 16]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          fog={false}
          blending={THREE.AdditiveBlending}
          uniforms={auroraUniforms}
          vertexShader={`
            varying vec2 vUv;
            uniform float uTime;
            void main() {
              vUv = uv;
              vec3 pos = position;
              pos.z += sin(pos.x * 0.13 + uTime) * 2.0;
              pos.y += cos(pos.x * 0.08 + uTime * 0.75) * 1.0;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            uniform float uTime;
            uniform vec3 uColorA;
            uniform vec3 uColorB;
            uniform vec3 uColorC;
            void main() {
              float wave = sin(vUv.x * 7.0 + uTime * 0.9) * 0.5 + 0.5;
              float band = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
              float ribbon = pow(sin(vUv.x * 4.8 - uTime * 0.48) * 0.5 + 0.5, 1.5);
              vec3 col = mix(uColorA, uColorB, wave);
              col = mix(col, uColorC, ribbon * 0.35);
              float alpha = band * (0.16 + 0.22 * ribbon);
              gl_FragColor = vec4(col, alpha);
            }
          `}
        />
      </mesh>

      {/* Rippled Reflective Midnight Lake (blur disabled on mobile for 60fps iPhone performance) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <MeshReflectorMaterial
          blur={isMobile ? [0, 0] : [300, 90]}
          resolution={isMobile ? 256 : 512}
          mixBlur={isMobile ? 0.35 : 0.85}
          mixStrength={34}
          roughness={0.28}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a071d"
          metalness={0.82}
          mirror={0.7}
          normalMap={waterNormal}
          normalScale={waterNormalScale}
        />
      </mesh>

      {/* Romantic Lakeside Pier, Stone Terrace & Catenary String Lights */}
      <group position={[0, 0.08, 3.2]}>
        {/* Wooden Pier Sub-frame & Support Pilings into the Water */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[4.5, 0.14, 6.2]} />
          <meshStandardMaterial color="#160d21" roughness={0.85} />
        </mesh>
        {[
          [-1.9, -0.45, -2.7],
          [1.9, -0.45, -2.7],
          [-1.9, -0.45, 0],
          [1.9, -0.45, 0],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.12, 0.14, 0.85, 10]} />
            <meshStandardMaterial color="#1c1126" roughness={0.9} />
          </mesh>
        ))}

        {/* Individual Wooden Planks */}
        {planks.map((zPos, i) => (
          <mesh key={i} position={[0, 0.04, zPos]} receiveShadow>
            <boxGeometry args={[4.36, 0.06, 0.34]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#2b1a38' : '#23142e'} roughness={0.72} />
          </mesh>
        ))}

        {/* Connected Lakeside Stone & Garden Terrace behind the Pier */}
        <group position={[0, -0.02, 4.8]}>
          <mesh receiveShadow>
            <boxGeometry args={[9.6, 0.22, 3.6]} />
            <meshStandardMaterial color="#181028" roughness={0.8} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.12, -1.78]}>
            <boxGeometry args={[9.6, 0.04, 0.08]} />
            <meshStandardMaterial color="#ffd39b" emissive="#ffae63" emissiveIntensity={1.25} />
          </mesh>

          {/* Ornamental Twin-Globe Streetlamps on the Terrace */}
          {[-3.6, 3.6].map((xPos, idx) => (
            <group key={idx} position={[xPos, 0.1, -1.1]}>
              <mesh position={[0, 0.95, 0]}>
                <cylinderGeometry args={[0.045, 0.08, 1.9, 10]} />
                <meshStandardMaterial color="#2a1b3d" metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0, 1.85, 0]}>
                <boxGeometry args={[0.56, 0.04, 0.04]} />
                <meshStandardMaterial color="#ffd79e" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.26, 1.96, 0]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshStandardMaterial color="#fff4d6" emissive="#ffb86c" emissiveIntensity={2.3} />
              </mesh>
              <mesh position={[0.26, 1.96, 0]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshStandardMaterial color="#fff4d6" emissive="#ff9ec4" emissiveIntensity={2.1} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Glowing Edge Strips */}
        <mesh position={[-2.18, 0.08, 0]}>
          <boxGeometry args={[0.06, 0.04, 6.0]} />
          <meshStandardMaterial color="#ffd39b" emissive="#ffae63" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[2.18, 0.08, 0]}>
          <boxGeometry args={[0.06, 0.04, 6.0]} />
          <meshStandardMaterial color="#ffd39b" emissive="#ffae63" emissiveIntensity={1.5} />
        </mesh>

        {/* Front Low Balustrade Railings */}
        <mesh position={[-1.45, 0.42, -2.85]}>
          <boxGeometry args={[1.35, 0.045, 0.05]} />
          <meshStandardMaterial color="#342242" roughness={0.65} />
        </mesh>
        <mesh position={[1.45, 0.42, -2.85]}>
          <boxGeometry args={[1.35, 0.045, 0.05]} />
          <meshStandardMaterial color="#342242" roughness={0.65} />
        </mesh>

        {/* Side Railings */}
        <mesh position={[-2.08, 0.46, 0]}>
          <boxGeometry args={[0.06, 0.05, 5.4]} />
          <meshStandardMaterial color="#342242" roughness={0.65} />
        </mesh>
        <mesh position={[2.08, 0.46, 0]}>
          <boxGeometry args={[0.06, 0.05, 5.4]} />
          <meshStandardMaterial color="#342242" roughness={0.65} />
        </mesh>

        {/* Pier Lantern Posts */}
        {postZ.flatMap((z) => [
          [-2.08, 0.55, z],
          [2.08, 0.55, z],
        ]).map((pos, idx) => (
          <group key={idx} position={pos as [number, number, number]}>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.065, 0.085, 0.76, 12]} />
              <meshStandardMaterial color="#2b1c38" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <sphereGeometry args={[0.105, 14, 14]} />
              <meshStandardMaterial
                color="#fff1d6"
                emissive="#ffb86c"
                emissiveIntensity={2.3}
              />
            </mesh>
          </group>
        ))}

        {/* Draped Catenary Fairy-Light Cables & Bulbs */}
        <PierCatenaryGarlands />
      </group>

      {/* Rich Festival Elements: Love Arch, Blossom Trees, Water Lanterns, Boats, 360° City, Mountains */}
      <FestiveDetails />
    </group>
  );
}
