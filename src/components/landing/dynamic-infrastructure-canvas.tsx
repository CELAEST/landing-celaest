"use client";

import React, { Suspense, useRef, useState, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getBrainParticleData, BrainParticleData } from "./brain-data-loader";

// =====================================================================
// CELAEST · GPU-Optimized Particle Brain Canvas (Zero-Jank 60 FPS)
// Analytical Curl Flow · Stride Subsampling · Visibility Pause
// =====================================================================

const LAYER_A_DESKTOP = 11000;
const LAYER_B_DESKTOP = 5000;
const LAYER_A_COMPACT = 7500;
const LAYER_B_COMPACT = 3500;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec3  uMousePos;
  uniform vec3  uColorMain;
  uniform vec3  uColorAccent;
  uniform float uAccentMix;
  uniform float uDrift;
  uniform float uSize;
  uniform float uLifeSpeed;

  attribute vec3  aNormal;
  attribute float aSeed;
  attribute float aPhase;

  varying vec3  vColor;
  varying float vAlpha;

  // Divergence-free analytical trig curl (~6 ALU ops vs ~380 ops for 6x 3D Simplex)
  vec3 fastCurl(vec3 p) {
    float sx = sin(p.y * 1.45 + p.z * 0.95);
    float sy = cos(p.z * 1.45 - p.x * 0.95);
    float sz = sin(p.x * 1.45 + p.y * 0.95);
    return normalize(vec3(
      sx - cos(p.z * 1.15),
      sy + sin(p.x * 1.15),
      sz - cos(p.y * 1.15)
    ) + 1e-5);
  }

  void main() {
    vec3 pos = position;

    float life = fract(aPhase + uTime * uLifeSpeed);
    float breathe = sin(life * 3.14159) * 0.5 + 0.15;
    vec3 normalPush = aNormal * (0.015 + aSeed * 0.04) * breathe;
    vec3 flow       = fastCurl(pos * 0.55 + uTime * 0.28 + aSeed * 6.2831);
    vec3 drift      = normalPush + flow * breathe * uDrift * (0.4 + aSeed * 0.7);
    pos += drift;

    vec3  toCursor = uMousePos - pos;
    float dist     = length(toCursor);
    float attract  = smoothstep(2.2, 0.0, dist) * uHover;

    if (attract > 0.001) {
      vec3 swirlNoise = fastCurl(pos * 1.5 + uTime * 0.9 + aSeed * 3.14);
      pos += toCursor * attract * 0.40 * (0.7 + aSeed * 0.5);
      pos += swirlNoise * attract * 0.45;
    }

    float accent = step(1.0 - uAccentMix, aSeed);
    vColor       = mix(uColorMain, uColorAccent, accent);

    vec4 sampledMV  = modelViewMatrix * vec4(position, 1.0);
    vec3 viewNormal = normalize(normalMatrix * aNormal);
    vec3 viewDir    = normalize(-sampledMV.xyz);
    float facing    = dot(viewNormal, viewDir);
    float front     = smoothstep(-0.35, 0.30, facing);
    float rim       = pow(1.0 - abs(facing), 1.4);
    float silhouette = front * 0.45 + rim * 0.85;

    float brightness = 0.55 + 0.5 * pow(1.0 - life, 1.4);
    brightness      += attract * 1.2;
    vColor *= brightness;

    vAlpha  = silhouette;
    vAlpha *= (1.0 - life * 0.85);
    vAlpha *= (0.40 + aSeed * 0.60);
    vAlpha *= (1.0 + attract * 0.6);
    vAlpha  = clamp(vAlpha, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize    = (uSize + aSeed * 1.0) * (11.0 / -mvPosition.z);
    gl_Position     = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3  vColor;
  varying float vAlpha;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function subsampleLayer(
  positions: Float32Array,
  normals: Float32Array,
  targetCount: number,
): { positions: Float32Array; normals: Float32Array; count: number } {
  const available = Math.floor(positions.length / 3);
  const count = Math.min(available, targetCount);
  if (count >= available) {
    return { positions, normals, count: available };
  }
  const sampledPos = new Float32Array(count * 3);
  const sampledNorm = new Float32Array(count * 3);
  const step = available / count;
  for (let i = 0; i < count; i++) {
    const srcIdx = Math.min(available - 1, Math.floor(i * step)) * 3;
    const dstIdx = i * 3;
    sampledPos[dstIdx] = positions[srcIdx];
    sampledPos[dstIdx + 1] = positions[srcIdx + 1];
    sampledPos[dstIdx + 2] = positions[srcIdx + 2];
    sampledNorm[dstIdx] = normals[srcIdx];
    sampledNorm[dstIdx + 1] = normals[srcIdx + 1];
    sampledNorm[dstIdx + 2] = normals[srcIdx + 2];
  }
  return { positions: sampledPos, normals: sampledNorm, count };
}

type LayerProps = {
  targetCount: number;
  positions: Float32Array;
  normals: Float32Array;
  config: {
    colorMain: string;
    colorAccent: string;
    accentMix: number;
    drift: number;
    size: number;
    lifeSpeed: number;
  };
  isHovered: boolean;
  pointer3D: React.MutableRefObject<THREE.Vector3>;
};

const ParticleLayer = ({
  targetCount,
  positions,
  normals,
  config,
  isHovered,
  pointer3D,
}: LayerProps) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const sampled = subsampleLayer(positions, normals, targetCount);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(sampled.positions, 3));
    geo.setAttribute("aNormal", new THREE.BufferAttribute(sampled.normals, 3));

    const seeds = new Float32Array(sampled.count);
    const phases = new Float32Array(sampled.count);
    for (let i = 0; i < sampled.count; i++) {
      seeds[i] = Math.random();
      phases[i] = Math.random();
    }
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [positions, normals, targetCount]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMousePos: { value: new THREE.Vector3(999, 999, 999) },
      uColorMain: { value: new THREE.Color(config.colorMain) },
      uColorAccent: { value: new THREE.Color(config.colorAccent) },
      uAccentMix: { value: config.accentMix },
      uDrift: { value: config.drift },
      uSize: { value: config.size },
      uLifeSpeed: { value: config.lifeSpeed },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((state, delta) => {
    const m = materialRef.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    const target = isHovered ? 1.0 : 0.0;
    const speed = isHovered ? 45 : 5;
    m.uniforms.uHover.value = THREE.MathUtils.lerp(
      m.uniforms.uHover.value,
      target,
      Math.min(1, delta * speed),
    );
    m.uniforms.uMousePos.value.copy(pointer3D.current);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const ParticleBrain = ({
  isHovered,
  pointer3D,
  scaleMultiplier = 1,
  data,
}: {
  isHovered: boolean;
  pointer3D: React.MutableRefObject<THREE.Vector3>;
  scaleMultiplier?: number;
  data: BrainParticleData;
}) => {
  const { viewport } = useThree();
  const autoFitScale = Math.min(1, Math.max(0.65, viewport.width / 7.6));
  const effectiveScale = scaleMultiplier * autoFitScale;
  const isCompact = scaleMultiplier < 0.9;

  return (
    <group rotation={[0, 0.35, 0]} scale={[effectiveScale, effectiveScale, effectiveScale]}>
      <ParticleLayer
        targetCount={isCompact ? LAYER_A_COMPACT : LAYER_A_DESKTOP}
        positions={data.layerA.positions}
        normals={data.layerA.normals}
        isHovered={isHovered}
        pointer3D={pointer3D}
        config={{
          colorMain: "#FFFFFF",
          colorAccent: "#E2E8F0",
          accentMix: 0.18,
          drift: 0.1,
          size: 1.95,
          lifeSpeed: 0.12,
        }}
      />
      <ParticleLayer
        targetCount={isCompact ? LAYER_B_COMPACT : LAYER_B_DESKTOP}
        positions={data.layerB.positions}
        normals={data.layerB.normals}
        isHovered={isHovered}
        pointer3D={pointer3D}
        config={{
          colorMain: "#F8FAFC",
          colorAccent: "#CBD5E1",
          accentMix: 0.3,
          drift: 0.28,
          size: 2.45,
          lifeSpeed: 0.18,
        }}
      />
    </group>
  );
};

const PointerTracker = ({
  isHovered,
  pointer3D,
}: {
  isHovered: boolean;
  pointer3D: React.MutableRefObject<THREE.Vector3>;
}) => {
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const idle = useMemo(() => new THREE.Vector3(999, 999, 999), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const wasHovered = useRef(false);

  useFrame((state) => {
    if (!isHovered) {
      pointer3D.current.lerp(idle, 0.08);
      wasHovered.current = false;
      return;
    }
    raycaster.setFromCamera(state.pointer, state.camera);
    raycaster.ray.intersectPlane(plane, target);
    if (!wasHovered.current) {
      pointer3D.current.copy(target);
      wasHovered.current = true;
      return;
    }
    pointer3D.current.lerp(target, 0.85);
  });

  return null;
};

interface DynamicInfrastructureCanvasProps {
  isHovered: boolean;
  visible: boolean;
  scaleMultiplier: number;
}

export default function DynamicInfrastructureCanvas({
  isHovered,
  visible,
  scaleMultiplier,
}: DynamicInfrastructureCanvasProps) {
  const pointer3D = useRef(new THREE.Vector3(999, 999, 999));
  const [data, setData] = useState<BrainParticleData | null>(null);
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );

  useEffect(() => {
    const onVisChange = () => setIsTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  useEffect(() => {
    let active = true;
    getBrainParticleData().then((res) => {
      if (active) setData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.25]}
      frameloop={visible && isTabVisible ? "always" : "never"}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "default",
        stencil: false,
      }}
    >
      <Suspense fallback={null}>
        {data && (
          <ParticleBrain
            isHovered={isHovered}
            pointer3D={pointer3D}
            scaleMultiplier={scaleMultiplier}
            data={data}
          />
        )}
        <PointerTracker isHovered={isHovered} pointer3D={pointer3D} />
      </Suspense>
    </Canvas>
  );
}
