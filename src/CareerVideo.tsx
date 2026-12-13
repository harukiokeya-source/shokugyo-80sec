import React from "react";
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Scene3D } from "./Scene3D";

export type Stage = {
  age: number;
  title: string;
  lines: string[];
  salary: string;
  busy: number;
  fun: number;
  hair: string;
  prop: string;
  image: string | null; // public/ 内の画像パス（AI生成画像を後で差し込む）
};

export type Episode = {
  job: string;
  sub: string;
  accent: string;
  hook: string;
  stages: Stage[];
  outro: string;
  choices: string[];
  cta: string;
  note: string;
};

export const HOOK = 120; // 4秒
export const STAGE = 285; // 9.5秒 × 7
export const OUTRO = 285;
export const totalFrames = HOOK + STAGE * 7 + OUTRO; // 2400 = 80秒

const FONT = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';
const BG = "#0f1420";
const INK = "#ffffff";
const SUB = "#9aa4b8";

const ease = Easing.bezier(0.22, 1, 0.36, 1);

const fadeUp = (frame: number, start: number, dist = 40) => ({
  opacity: interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
  transform: `translateY(${interpolate(frame, [start, start + 18], [dist, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  })}px)`,
});

/* ---------- イラスト（画像が無いときの代わり） ---------- */

const Person: React.FC<{ hair: string; x: number; y: number; s?: number; tie: string; bob: number }> = ({
  hair, x, y, s = 1, tie, bob,
}) => (
  <g transform={`translate(${x}, ${y + bob}) scale(${s})`}>
    <rect x={-70} y={40} width={140} height={190} rx={50} fill="#2b3a55" />
    <polygon points="-20,45 20,45 0,95" fill="#f5f5f5" />
    <polygon points="-8,55 8,55 12,130 0,145 -12,130" fill={tie} />
    <circle cx={0} cy={-15} r={58} fill="#f2c9a5" />
    <path d="M -60 -20 Q -58 -85 0 -80 Q 58 -85 60 -20 Q 40 -55 0 -52 Q -40 -55 -60 -20 Z" fill={hair} />
    <circle cx={-20} cy={-10} r={6} fill="#222" />
    <circle cx={20} cy={-10} r={6} fill="#222" />
    <path d="M -14 15 Q 0 26 14 15" stroke="#222" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const Prop: React.FC<{ kind: string; accent: string; t: number }> = ({ kind, accent, t }) => {
  const pop = (d: number) => Math.min(1, Math.max(0, (t - d) / 10));
  switch (kind) {
    case "laptop":
      return (
        <g transform={`translate(540, 610) scale(${pop(8)})`}>
          <rect x={-150} y={-90} width={300} height={180} rx={14} fill="#cfd6e4" />
          <rect x={-135} y={-76} width={270} height={150} rx={6} fill="#1b2335" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-115} y={-58 + i * 34} width={interpolate(t, [10 + i * 6, 30 + i * 6], [0, 200 - i * 30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} height={14} rx={7} fill={i === 0 ? accent : "#56627a"} />
          ))}
          <rect x={-190} y={90} width={380} height={22} rx={8} fill="#aeb7c8" />
        </g>
      );
    case "papers":
      return (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={760} y={680 - i * 28 * pop(i * 4)} width={180} height={24} rx={4} fill={i % 2 ? "#e9edf5" : "#cfd6e4"} />
          ))}
          <g transform={`translate(230, 330) scale(${pop(6)})`}>
            <circle r={70} fill="#f4e3a1" />
            <circle cx={30} cy={-20} r={62} fill={BG} />
          </g>
          <text x={230} y={480} fill={SUB} fontSize={40} fontFamily={FONT} textAnchor="middle" opacity={pop(12)}>23:58</text>
        </g>
      );
    case "team":
      return (
        <g opacity={pop(6)}>
          <Person hair="#3b2a1a" x={250} y={560} s={0.6} tie="#6c8cd5" bob={0} />
          <Person hair="#1d1d1f" x={830} y={560} s={0.6} tie="#e07a5f" bob={0} />
        </g>
      );
    case "chart":
      return (
        <g transform="translate(790, 690)">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 50 - 100} y={-(60 + i * 45) * pop(6 + i * 4)} width={36} height={(60 + i * 45) * pop(6 + i * 4)} rx={6} fill={i === 3 ? accent : "#56627a"} />
          ))}
        </g>
      );
    case "building":
      return (
        <g transform={`translate(830, 700) scale(${pop(6)})`}>
          <rect x={-90} y={-330} width={180} height={330} fill="#2f3b52" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={-65 + (i % 3) * 50} y={-300 + Math.floor(i / 3) * 70} width={30} height={40} fill={(i + Math.floor(t / 15)) % 4 === 0 ? accent : "#5d6b86"} />
          ))}
        </g>
      );
    case "fork":
      return (
        <g opacity={pop(6)} fontFamily={FONT} fontSize={38} fontWeight={700}>
          <path d="M 540 760 L 540 700 Q 540 640 330 600" stroke={accent} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M 540 700 Q 540 640 750 600" stroke="#e0b44c" strokeWidth={14} fill="none" strokeLinecap="round" />
          <text x={250} y={570} fill={accent} textAnchor="middle">パートナー</text>
          <text x={830} y={570} fill="#e0b44c" textAnchor="middle">CFO・独立</text>
        </g>
      );
    case "sunset":
      return (
        <g>
          <circle cx={540} cy={760 - 80 * pop(4)} r={130} fill="#f2a65a" opacity={0.85} />
          <rect x={0} y={700} width={1080} height={200} fill={BG} />
        </g>
      );
    default:
      return null;
  }
};

const Visual: React.FC<{ stage: Stage; accent: string; t: number }> = ({ stage, accent, t }) => {
  if (stage.image) {
    const zoom = interpolate(t, [0, STAGE], [1.05, 1.15]);
    return (
      <div style={{ position: "absolute", left: 60, top: 300, width: 960, height: 760, borderRadius: 36, overflow: "hidden" }}>
        <Img src={staticFile(stage.image)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1060 }}>
      <Scene3D stage={stage} accent={accent} width={1080} height={1060} dur={STAGE} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 260, background: `linear-gradient(${BG}, rgba(15,20,32,0))` }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 220, background: `linear-gradient(rgba(15,20,32,0), ${BG})` }} />
    </div>
  );
};

/* ---------- 部品 ---------- */

const Meter: React.FC<{ label: string; value: number; color: string; t: number; delay: number }> = ({ label, value, color, t, delay }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 150, fontSize: 34, color: SUB }}>{label}</div>
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        style={{
          width: 44, height: 44, borderRadius: 12,
          background: i <= value && t > delay + i * 3 ? color : "#273046",
        }}
      />
    ))}
  </div>
);

const Timeline: React.FC<{ age: number; prevAge: number; accent: string; t: number }> = ({ age, prevAge, accent, t }) => {
  const a = interpolate(t, [0, 20], [prevAge, age], { extrapolateRight: "clamp", easing: ease });
  const p = (a - 22) / (60 - 22);
  return (
    <div style={{ position: "absolute", left: 60, right: 180, top: 170, height: 12, background: "#273046", borderRadius: 6 }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: accent, borderRadius: 6 }} />
      <div style={{ position: "absolute", left: 0, top: 24, fontSize: 28, color: SUB }}>22歳</div>
      <div style={{ position: "absolute", right: 0, top: 24, fontSize: 28, color: SUB }}>60歳</div>
    </div>
  );
};

const Header: React.FC<{ ep: Episode }> = ({ ep }) => (
  <div style={{ position: "absolute", left: 60, top: 70, display: "flex", alignItems: "baseline", gap: 20 }}>
    <div style={{ fontSize: 52, fontWeight: 900, color: INK }}>{ep.job}の人生</div>
    <div style={{ fontSize: 32, color: ep.accent, fontWeight: 700 }}>{ep.sub}</div>
  </div>
);

/* ---------- シーン ---------- */

const HookScene: React.FC<{ ep: Episode }> = ({ ep }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: 30, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ fontSize: 40, color: ep.accent, fontWeight: 700, marginBottom: 30, ...fadeUp(f, 0) }}>{ep.sub}</div>
      <div style={{ fontSize: 100, fontWeight: 900, color: INK, textAlign: "center", lineHeight: 1.3, whiteSpace: "pre-line", transform: `scale(${0.8 + 0.2 * s})`, opacity: s }}>
        {ep.hook}
      </div>
      <div style={{ fontSize: 40, color: SUB, marginTop: 50, ...fadeUp(f, 25) }}>入社 → 定年まで80秒で</div>
    </AbsoluteFill>
  );
};

const StageScene: React.FC<{ ep: Episode; i: number }> = ({ ep, i }) => {
  const t = useCurrentFrame();
  const st = ep.stages[i];
  const prevAge = i === 0 ? 22 : ep.stages[i - 1].age;
  const out = interpolate(t, [STAGE - 10, STAGE], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Visual stage={st} accent={ep.accent} t={t} />
      <Header ep={ep} />
      <Timeline age={st.age} prevAge={prevAge} accent={ep.accent} t={t} />
      <div style={{ position: "absolute", left: 60, top: 1080, right: 120 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 24, ...fadeUp(t, 4) }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: ep.accent, lineHeight: 1 }}>{st.age}歳</div>
          <div style={{ fontSize: 60, fontWeight: 900, color: INK }}>{st.title}</div>
        </div>
        <div style={{ marginTop: 30 }}>
          {st.lines.map((l, k) => (
            <div key={k} style={{ fontSize: 46, color: INK, lineHeight: 1.6, ...fadeUp(t, 22 + k * 30) }}>{l}</div>
          ))}
        </div>
        <div style={{ marginTop: 30, display: "inline-block", padding: "16px 30px", borderRadius: 20, background: "#1b2335", border: `3px solid ${ep.accent}`, ...fadeUp(t, 90) }}>
          <span style={{ fontSize: 32, color: SUB }}>年収目安　</span>
          <span style={{ fontSize: 50, fontWeight: 900, color: INK }}>{st.salary}</span>
        </div>
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 14, ...fadeUp(t, 120) }}>
          <Meter label="忙しさ" value={st.busy} color="#e07a5f" t={t} delay={120} />
          <Meter label="やりがい" value={st.fun} color={ep.accent} t={t} delay={130} />
        </div>
        <div style={{ marginTop: 30, fontSize: 26, color: "#5d6b86" }}>{ep.note}</div>
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC<{ ep: Episode }> = ({ ep }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ fontSize: 96, fontWeight: 900, color: INK, textAlign: "center", lineHeight: 1.3, whiteSpace: "pre-line", ...fadeUp(f, 0) }}>{ep.outro}</div>
      <div style={{ display: "flex", gap: 30, marginTop: 60, ...fadeUp(f, 20) }}>
        {ep.choices.map((c, k) => (
          <div key={k} style={{ padding: "20px 30px", borderRadius: 20, background: "#1b2335", border: `3px solid ${ep.accent}`, fontSize: 40, color: INK, fontWeight: 700 }}>{c}</div>
        ))}
      </div>
      <div style={{ fontSize: 38, color: ep.accent, marginTop: 70, fontWeight: 700, ...fadeUp(f, 45) }}>{ep.cta}</div>
    </AbsoluteFill>
  );
};

/* ---------- 音（BGM・効果音）：音源は scripts/make_audio.py で生成 ---------- */

const BGM_VOL = 0.32;

const SE: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Html5Audio src={staticFile(`audio/${src}.mp3`)} volume={vol} />
  </Sequence>
);

// ステージ内の効果音（StageSceneの文字が出るタイミングに合わせる）
const StageSounds: React.FC<{ st: Stage }> = ({ st }) => (
  <>
    <SE at={0} src="se_whoosh" vol={0.5} />
    <SE at={4} src="se_pop" vol={0.45} />
    <SE at={22} src="se_pop" vol={0.3} />
    <SE at={52} src="se_pop" vol={0.3} />
    <SE at={90} src="se_coin" vol={0.4} />
    {[1, 2, 3, 4, 5].filter((i) => i <= st.busy).map((i) => (
      <SE key={`b${i}`} at={120 + i * 3} src="se_tick" vol={0.18} />
    ))}
    {[1, 2, 3, 4, 5].filter((i) => i <= st.fun).map((i) => (
      <SE key={`f${i}`} at={130 + i * 3} src="se_tick" vol={0.18} />
    ))}
  </>
);

const SoundTrack: React.FC<{ ep: Episode }> = ({ ep }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <>
      <Html5Audio
        src={staticFile("audio/bgm.mp3")}
        volume={(f) =>
          BGM_VOL * interpolate(f, [0, 8, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <SE at={0} src="se_hook" vol={0.6} />
      {ep.stages.map((st, i) => (
        <Sequence key={i} from={HOOK + i * STAGE} durationInFrames={STAGE} layout="none">
          <StageSounds st={st} />
        </Sequence>
      ))}
      <Sequence from={HOOK + STAGE * ep.stages.length} durationInFrames={OUTRO} layout="none">
        <SE at={0} src="se_whoosh" vol={0.5} />
        <SE at={20} src="se_outro" vol={0.5} />
        <SE at={45} src="se_pop" vol={0.35} />
      </Sequence>
    </>
  );
};

// --props に台本JSON（平らな形）を直接渡しても、{ episode: ... } の形でも動くようにする
export const CareerVideo: React.FC<{ episode?: Episode } & Partial<Episode>> = (props) => {
  const ep: Episode = props.job && props.stages ? (props as Episode) : (props.episode as Episode);
  return (
  <AbsoluteFill style={{ background: BG, fontFamily: FONT }}>
    <SoundTrack ep={ep} />
    <Sequence durationInFrames={HOOK}>
      <HookScene ep={ep} />
    </Sequence>
    {ep.stages.map((_, i) => (
      <Sequence key={i} from={HOOK + i * STAGE} durationInFrames={STAGE}>
        <StageScene ep={ep} i={i} />
      </Sequence>
    ))}
    <Sequence from={HOOK + STAGE * ep.stages.length} durationInFrames={OUTRO}>
      <OutroScene ep={ep} />
    </Sequence>
  </AbsoluteFill>
  );
};
