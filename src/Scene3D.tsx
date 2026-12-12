import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Stage } from "./CareerVideo";

// ローポリ調：flatShading の MeshStandardMaterial と、分割数の少ない形だけで作る
const M: React.FC<{ c: string; e?: string; ei?: number }> = ({ c, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={0.85} emissive={e ?? "#000000"} emissiveIntensity={ei} />
);

const usePop = (delay: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 12, stiffness: 120 } });
};

/* ---------- 人物 ---------- */
export const Person: React.FC<{
  hair: string; tie: string; suit?: string; pos?: [number, number, number]; s?: number; rotY?: number; bob?: number; armUp?: boolean;
}> = ({ hair, tie, suit = "#2b3a55", pos = [0, 0, 0], s = 1, rotY = 0, bob = 0, armUp = false }) => (
  <group position={[pos[0], pos[1] + bob, pos[2]]} scale={s} rotation={[0, rotY, 0]}>
    {/* 脚 */}
    <mesh position={[-0.16, 0.45, 0]} castShadow><boxGeometry args={[0.24, 0.9, 0.26]} /><M c="#1f2a40" /></mesh>
    <mesh position={[0.16, 0.45, 0]} castShadow><boxGeometry args={[0.24, 0.9, 0.26]} /><M c="#1f2a40" /></mesh>
    <mesh position={[-0.16, 0.04, 0.06]} castShadow><boxGeometry args={[0.26, 0.1, 0.38]} /><M c="#141414" /></mesh>
    <mesh position={[0.16, 0.04, 0.06]} castShadow><boxGeometry args={[0.26, 0.1, 0.38]} /><M c="#141414" /></mesh>
    {/* 胴体 */}
    <mesh position={[0, 1.25, 0]} castShadow><boxGeometry args={[0.72, 0.8, 0.38]} /><M c={suit} /></mesh>
    <mesh position={[0, 1.4, 0.195]}><boxGeometry args={[0.2, 0.45, 0.02]} /><M c="#f2f2f2" /></mesh>
    <mesh position={[0, 1.35, 0.21]}><boxGeometry args={[0.09, 0.42, 0.02]} /><M c={tie} /></mesh>
    {/* 腕 */}
    <mesh position={[-0.46, 1.2, 0]} castShadow><boxGeometry args={[0.2, 0.72, 0.24]} /><M c={suit} /></mesh>
    <group position={[0.46, 1.55, 0]} rotation={[0, 0, armUp ? 2.4 : 0]}>
      <mesh position={[0, -0.35, 0]} castShadow><boxGeometry args={[0.2, 0.72, 0.24]} /><M c={suit} /></mesh>
    </group>
    {/* 頭 */}
    <mesh position={[0, 1.95, 0]} castShadow><icosahedronGeometry args={[0.34, 0]} /><M c="#e9bf97" /></mesh>
    <mesh position={[0, 2.17, -0.03]} castShadow><boxGeometry args={[0.6, 0.18, 0.56]} /><M c={hair} /></mesh>
    <mesh position={[0, 2.0, -0.22]}><boxGeometry args={[0.58, 0.36, 0.16]} /><M c={hair} /></mesh>
    <mesh position={[-0.12, 1.98, 0.3]}><boxGeometry args={[0.06, 0.06, 0.04]} /><M c="#1a1a1a" /></mesh>
    <mesh position={[0.12, 1.98, 0.3]}><boxGeometry args={[0.06, 0.06, 0.04]} /><M c="#1a1a1a" /></mesh>
  </group>
);

/* ---------- 小道具 ---------- */
const Desk: React.FC<{ accent: string; t: number; pos?: [number, number, number] }> = ({ accent, t, pos = [0, 0, 0.9] }) => {
  const glow = 0.6 + 0.4 * Math.sin(t / 6);
  return (
    <group position={pos}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 0.08, 0.8]} /><M c="#c9a77c" /></mesh>
      {[[-0.82, -0.32], [0.82, -0.32], [-0.82, 0.32], [0.82, 0.32]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.37, z]}><boxGeometry args={[0.07, 0.74, 0.07]} /><M c="#8a6b4a" /></mesh>
      ))}
      <mesh position={[0, 0.8, 0.05]}><boxGeometry args={[0.7, 0.03, 0.45]} /><M c="#b8c0cc" /></mesh>
      <mesh position={[0, 1.02, -0.17]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.7, 0.45, 0.03]} /><M c="#1b2335" e={accent} ei={0.35 * glow} /></mesh>
    </group>
  );
};

const Papers: React.FC<{ delay: number; pos: [number, number, number] }> = ({ delay, pos }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [delay, delay + 60], [0, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <group position={pos}>
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} position={[Math.sin(i * 1.7) * 0.04, 0.83 + i * 0.07, Math.cos(i) * 0.04]} rotation={[0, i * 0.3, 0]} castShadow>
          <boxGeometry args={[0.5, 0.06, 0.38]} /><M c={i % 2 ? "#eef1f6" : "#d9dfea"} />
        </mesh>
      ))}
    </group>
  );
};

const Bars: React.FC<{ accent: string }> = ({ accent }) => {
  const p = [usePop(20), usePop(30), usePop(40), usePop(50)];
  return (
    <group position={[1.7, 0, -0.6]}>
      {p.map((v, i) => {
        const h = (0.6 + i * 0.5) * v;
        return (
          <mesh key={i} position={[i * 0.38 - 0.57, h / 2, 0]} castShadow>
            <boxGeometry args={[0.28, Math.max(h, 0.001), 0.28]} /><M c={i === 3 ? accent : "#56627a"} />
          </mesh>
        );
      })}
    </group>
  );
};

const City: React.FC<{ accent: string; night?: boolean }> = ({ accent, night }) => {
  const p = usePop(5);
  const bs: [number, number, number, number][] = [[-6, -11, 2, 6], [-3.4, -13, 1.8, 9], [-0.6, -14, 2.4, 12], [2.4, -12, 1.8, 8], [5.2, -13, 2.2, 10], [-8, -15, 2, 7], [7.8, -15, 2, 9]];
  return (
    <group scale={[1, p, 1]}>
      {bs.map(([x, z, w, h], i) => (
        <mesh key={i} position={[x, h / 2, z]} castShadow receiveShadow>
          <boxGeometry args={[w, h, w]} />
          <M c={night ? "#1c2436" : "#6d7d99"} e={night ? (i % 2 ? accent : "#f4d27a") : undefined} ei={night ? 0.12 : 0} />
        </mesh>
      ))}
    </group>
  );
};

const Fork: React.FC<{ accent: string }> = ({ accent }) => {
  const p = usePop(15);
  return (
    <group scale={p}>
      <mesh position={[-1.3, 0.02, -1.5]} rotation={[-Math.PI / 2, 0, 0.6]}><planeGeometry args={[0.8, 4]} /><M c={accent} /></mesh>
      <mesh position={[1.3, 0.02, -1.5]} rotation={[-Math.PI / 2, 0, -0.6]}><planeGeometry args={[0.8, 4]} /><M c="#e0b44c" /></mesh>
      <group position={[-2.3, 0, -3]}>
        <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.05, 0.05, 1.6, 5]} /><M c="#6b5137" /></mesh>
        <mesh position={[0, 1.55, 0]}><boxGeometry args={[1, 0.4, 0.06]} /><M c={accent} /></mesh>
      </group>
      <group position={[2.3, 0, -3]}>
        <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.05, 0.05, 1.6, 5]} /><M c="#6b5137" /></mesh>
        <mesh position={[0, 1.55, 0]}><boxGeometry args={[1, 0.4, 0.06]} /><M c="#e0b44c" /></mesh>
      </group>
    </group>
  );
};

const Trees: React.FC = () => (
  <group>
    {[[-3, -3], [3.2, -2.6], [-2.2, -5], [2.4, -5.5]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.1, 0.14, 0.8, 5]} /><M c="#6b5137" /></mesh>
        <mesh position={[0, 1.3, 0]} castShadow><coneGeometry args={[0.7, 1.6, 6]} /><M c="#3f7a4f" /></mesh>
      </group>
    ))}
  </group>
);

/* ---------- 場面ごとの設定 ---------- */
type Look = { bg: string; floor: string; sun: string; sunI: number; amb: number };
const LOOKS: Record<string, Look> = {
  laptop: { bg: "#cfe0f2", floor: "#e7e2d8", sun: "#ffffff", sunI: 2.2, amb: 0.9 },
  papers: { bg: "#0c1224", floor: "#3a3f4d", sun: "#9db4ff", sunI: 0.9, amb: 0.35 },
  team: { bg: "#d8e6f0", floor: "#e7e2d8", sun: "#ffffff", sunI: 2.2, amb: 0.9 },
  chart: { bg: "#dfe7ef", floor: "#dcd6cb", sun: "#ffffff", sunI: 2.2, amb: 0.9 },
  building: { bg: "#9fc3e6", floor: "#b9c2cc", sun: "#fff4e0", sunI: 2.4, amb: 0.8 },
  fork: { bg: "#bfe3d0", floor: "#9fc98a", sun: "#fff6e5", sunI: 2.3, amb: 0.85 },
  sunset: { bg: "#f2a36b", floor: "#c98d62", sun: "#ffb070", sunI: 2.0, amb: 0.6 },
};

const SceneContent: React.FC<{ stage: Stage; accent: string }> = ({ stage, accent }) => {
  const t = useCurrentFrame();
  const L = LOOKS[stage.prop] ?? LOOKS.laptop;
  const bob = Math.abs(Math.sin(t / 9)) * 0.03;
  const enter = usePop(0);
  const k = stage.prop;
  // 人物の位置と姿勢
  const sitBehindDesk = k === "laptop" || k === "papers";
  return (
    <>
      <color attach="background" args={[L.bg]} />
      <fog attach="fog" args={[L.bg, 12, 40]} />
      <hemisphereLight args={["#ffffff", L.floor, L.amb]} />
      <directionalLight position={[4, 8, 5]} intensity={L.sunI} color={L.sun} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[14, 12]} /><M c={L.floor} /></mesh>

      <group scale={enter}>
        <Person hair={stage.hair} tie={accent} pos={sitBehindDesk ? [0, 0, -0.1] : [0, 0, 0]} bob={bob}
          armUp={k === "team" || k === "chart"} rotY={k === "team" ? -0.35 : k === "chart" ? 0.4 : 0} />
      </group>

      {k === "laptop" && <Desk accent={accent} t={t} />}
      {k === "papers" && (
        <>
          <Desk accent={accent} t={t} />
          <Papers delay={10} pos={[-0.55, 0, 0.9]} />
          <Papers delay={30} pos={[0.6, 0, 0.95]} />
          <City accent={accent} night />
          <mesh position={[-3, 6, -8]}><icosahedronGeometry args={[0.7, 0]} /><M c="#f4e3a1" e="#f4e3a1" ei={0.8} /></mesh>
        </>
      )}
      {k === "team" && (
        <>
          <Person hair="#3b2a1a" tie="#6c8cd5" pos={[1.4, 0, 0.6]} s={0.85} rotY={-0.9} />
          <Person hair="#1d1d1f" tie="#e07a5f" pos={[0.9, 0, 1.6]} s={0.85} rotY={-1.6} />
        </>
      )}
      {k === "chart" && <Bars accent={accent} />}
      {k === "building" && <City accent={accent} />}
      {k === "fork" && <Fork accent={accent} />}
      {k === "sunset" && (
        <>
          <mesh position={[0, 3.5 - 1.2 * Math.min(1, t / 200), -12]}><icosahedronGeometry args={[2, 1]} /><M c="#ffcf8a" e="#ff9a4a" ei={1.2} /></mesh>
          <Trees />
          <mesh position={[1.2, 0.25, 0.6]}><boxGeometry args={[1.4, 0.1, 0.5]} /><M c="#8a6b4a" /></mesh>
        </>
      )}
    </>
  );
};

export const Scene3D: React.FC<{ stage: Stage; accent: string; width: number; height: number; dur: number }> = ({
  stage, accent, width, height, dur,
}) => {
  const t = useCurrentFrame();
  // ゆっくり回り込むカメラ
  const a = interpolate(t, [0, dur], [-0.35, 0.35]);
  const r = interpolate(t, [0, dur], [7.2, 6.4]);
  const camPos: [number, number, number] = [Math.sin(a) * r, 3.1, Math.cos(a) * r];
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ fov: 38, position: camPos }}
      onCreated={({ camera }) => camera.lookAt(0, 1.3, 0)}>
      <CamRig pos={camPos} />
      <SceneContent stage={stage} accent={accent} />
    </ThreeCanvas>
  );
};

// フレームごとにカメラを動かす
const CamRig: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(0, 1.25, 0);
  camera.updateProjectionMatrix();
  return null;
};
