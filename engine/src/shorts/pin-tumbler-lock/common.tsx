import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig, type Shot } from '../../kit/Camera';
import { LockMechanism } from '../../kit/props/Locks';
import { RealStage } from '../../kit/real/Stage';
import { RealPost } from '../../kit/real/Post';
import WORDS from './words.json';
import BOARD from './storyboard.json';

export const w = (n: number) => Math.round(WORDS[n].startMs * 30 / 1000);
export const END = Math.ceil((69720 + 500) * 30 / 1000);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ramp = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, b], [x, y], clamp);
const smooth = (v: number) => v * v * (3 - 2 * v);

type V3 = [number, number, number];
const camera = (i: number): Shot => {
  // The external key needs a wide establishing view, while pin explanations fill the frame.
  if (i === 0) return { pos: [-4.5, 5, 31], look: [-2.25, 0.45, 0], fov: 40 };
  if (i === 14) return { pos: [-4.5, 5.5, 31], look: [-2.25, 0.5, 0], fov: 40 };
  if (i === 24) return { pos: [5.9, 3.3, 12], look: [1.7, -0.1, 0], fov: 37 };
  if (i === 26) return { pos: [-8, 8, 27], look: [-1.6, 0.45, 0], fov: 40 };
  const kind = BOARD[i].angle;
  if (kind === 'wide') return { pos: [-5.8, 5.5, 20], look: [-0.55, 0.5, 0], fov: 40 };
  if (kind === 'high') return { pos: [i % 2 ? -5 : 4.2, 7, 17], look: [-0.25, 0.75, 0], fov: 38 };
  if (kind === 'medium') return { pos: [-2.2, 3.6, 19.5], look: [-0.65, 0.75, 0], fov: 38 };
  return { pos: [5.8, 2.6, 17], look: [0.1, 0.6, 0], fov: 38 };
};

const labels: Record<number, string> = {
  1: 'کلید اشتباه', 3: 'مغزی', 4: 'زبانه', 8: 'جفت پین', 9: 'فنر',
  12: 'پین مسدودکننده', 15: 'دندانه‌های کلید', 18: 'محل اتصال پین‌ها',
  19: 'خط برش', 20: 'ارتفاع نادرست', 22: 'کلید درست', 24: 'زبانه',
};

export const LockScene: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const start = index === 0 ? 0 : BOARD[index].frame;
  const end = BOARD[index + 1]?.frame ?? END;
  let insertion = 0, turn = 0, pins = 5, springs = true, showKey = false, wrong = false, shear = false, highlight = -1;
  if (index <= 1) { insertion = index === 0 ? smooth(ramp(f, 0, w(6))) : 1; showKey = true; wrong = true; highlight = 2; shear = index === 1; }
  else if (index <= 6) {
    pins = 0; springs = false;
    turn = index === 4 ? ramp(f, w(28), w(32)) : index >= 5 ? (Math.sin((f - w(33)) / 16) + 1) / 2 : 0;
  } else if (index === 7) { pins = Math.min(5, Math.max(0, Math.floor(ramp(f, start, end - 5, 0, 5.9)))); springs = false; }
  else if (index === 8) { springs = false; highlight = 2; }
  else if (index <= 13) { shear = index >= 11; highlight = index >= 12 ? 2 : -1; }
  else if (index === 14) { showKey = true; wrong = true; insertion = smooth(ramp(f, start, end - 1)); }
  else if (index <= 21) { showKey = true; insertion = 1; wrong = index !== 18 && index !== 19; shear = index >= 17; highlight = wrong ? 2 : -1; }
  else if (index === 22) { showKey = true; insertion = 1; shear = true; }
  else { showKey = true; insertion = 1; turn = smooth(ramp(f, w(145), w(149))); shear = index === 23; }
  // End on the complete working mechanism, then return gently to the opening position.
  if (index === 26) { turn = ramp(f, w(158), END - 5, 1, 0); }
  const from = camera(index);
  const to: Shot = { ...from, pos: [from.pos[0] + (index % 2 ? 0.28 : -0.28), from.pos[1] - 0.12, from.pos[2] * 0.965] };
  const label = labels[index];
  return <AbsoluteFill style={{ background: '#223448' }}>
    <ThreeCanvas width={width} height={height} shadows dpr={1}>
      <CameraRig from={from} to={to} start={start} end={end} />
      <RealStage azimuth={0} elevation={52} center={[0, 0.5, 0]} span={9} env={0.8} sun={2.3} zenith="#506781" horizon="#9bafc2" skyBright={0.75} fog={null} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[-4, 4, 9]} intensity={1.4} color="#d2e5ff" />
      <LockMechanism insertion={insertion} wrong={wrong} turn={turn} pins={pins} springs={springs} showKey={showKey} showShear={shear} highlight={highlight} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.06, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} /><meshStandardMaterial color="#34495b" roughness={0.78} metalness={0.12} />
      </mesh>
      <RealPost ao={0.55} aoRadius={0.3} bloom={0} exposure={0.85} saturation={1.04} contrast={1.02} vignette={0.12} aoDoubleSided />
    </ThreeCanvas>
    {label && <div dir="rtl" style={{ position: 'absolute', top: '23%', left: '12%', right: '12%', textAlign: 'center', opacity: ramp(f, start, start + 8), color: '#f3fafc', fontFamily: 'Tahoma, Arial, sans-serif', fontSize: 48, fontWeight: 700 }}>
      <span style={{ display: 'inline-block', padding: '15px 30px', background: 'rgba(12,26,39,0.88)', border: '1px solid #779ca7', borderRadius: 40 }}>{label}</span>
      <div style={{ width: 2, height: 65, background: '#6cddd2', margin: '0 auto' }} />
    </div>}
  </AbsoluteFill>;
};

export const shot = (index: number) => ({ start: index === 0 ? 0 : BOARD[index].frame, render: () => <LockScene index={index} /> });
