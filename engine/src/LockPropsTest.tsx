import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from './kit/Camera';
import { LockMechanism } from './kit/props/Locks';
import { RealStage } from './kit/real/Stage';
import { RealPost } from './kit/real/Post';

export const LockPropsTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const state = Math.floor(frame / 30);
  return <ThreeCanvas width={width} height={height} shadows>
    <CameraRig from={{ pos: [-4.5, 5, 31], look: [-2.25, 0.65, 0], fov: 40 }} end={180} />
    <RealStage azimuth={0} elevation={50} center={[0, 0.5, 0]} span={8} env={0.7} sun={3} zenith="#40516d" horizon="#8193a9" skyBright={0.65} fog={null} />
    <LockMechanism insertion={state < 2 ? 0 : 1} showKey={state !== 0} wrong={state === 2} turn={state === 4 ? 1 : 0} showShear={state >= 2} cutaway={state !== 5} highlight={state === 2 ? 2 : -1} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.06, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#253344" roughness={0.8} /></mesh>
    <RealPost ao={0.65} aoRadius={0.35} bloom={0} exposure={0.8} aoDoubleSided />
  </ThreeCanvas>;
};
