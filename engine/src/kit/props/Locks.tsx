import * as THREE from 'three';
import { useMemo } from 'react';
import { Common, Pop } from './Everyday';

export const LOCK_PIN_X = [-1.25, -0.65, -0.05, 0.55, 1.15];
export const LOCK_BITTING = [0.02, 0.22, -0.12, 0.12, -0.22];
export const LOCK_SHEAR = 0.66;
const BRASS = '#caa15a';
const STEEL = '#bbc6cf';

const Metal: React.FC<{ color?: string; roughness?: number }> = ({ color = BRASS, roughness = 0.42 }) =>
  <meshStandardMaterial color={color} metalness={0.45} roughness={roughness} />;

export const CoilSpring: React.FC<{ bottom: number; top: number; radius?: number }> = ({ bottom, top, radius = 0.105 }) => {
  const geometry = useMemo(() => {
    const points = Array.from({ length: 97 }, (_, i) => {
      const t = i / 96, angle = t * Math.PI * 12;
      return new THREE.Vector3(Math.cos(angle) * radius, bottom + (top - bottom) * t, Math.sin(angle) * radius);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 96, 0.018, 6, false);
  }, [bottom, top, radius]);
  return <mesh geometry={geometry} castShadow><Metal color="#e2e8ed" roughness={0.22} /></mesh>;
};

export const LockKey: React.FC<Common & { wrong?: boolean }> = ({ wrong = false, ...c }) => {
  const blade = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.5, -0.48);
    shape.lineTo(1.7, -0.48);
    shape.lineTo(1.85, -0.32);
    shape.lineTo(1.65, -0.1);
    for (let i = LOCK_PIN_X.length - 1; i >= 0; i--) {
      const h = LOCK_BITTING[i] + (wrong && i === 2 ? 0.25 : 0);
      shape.lineTo(LOCK_PIN_X[i] + 0.19, h + 0.16);
      shape.lineTo(LOCK_PIN_X[i], h);
      shape.lineTo(LOCK_PIN_X[i] - 0.19, h + 0.16);
    }
    shape.lineTo(-1.65, 0.26);
    shape.lineTo(-2.5, 0.26);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025 });
  }, [wrong]);
  return <Pop {...c}>
    <mesh geometry={blade} position={[0, 0, -0.07]} castShadow><Metal color="#e0b96d" /></mesh>
    <mesh position={[-2.95, -0.08, 0]} castShadow>
      <torusGeometry args={[0.56, 0.14, 12, 48]} /><Metal color="#e0b96d" />
    </mesh>
    <mesh position={[-2.38, -0.08, 0]} castShadow><boxGeometry args={[0.25, 0.85, 0.22]} /><Metal color="#e0b96d" /></mesh>
    <mesh position={[-0.43, -0.31, 0.083]}><boxGeometry args={[3.2, 0.025, 0.012]} /><Metal color="#816332" roughness={0.45} /></mesh>
  </Pop>;
};

export type LockMechanismProps = Common & {
  insertion?: number;
  wrong?: boolean;
  turn?: number;
  cutaway?: boolean;
  pins?: number;
  springs?: boolean;
  housing?: boolean;
  showKey?: boolean;
  showShear?: boolean;
  highlight?: number;
  bolt?: boolean;
};

/** Enlarged cutaway: key insertion and plug rotation are physical states, 0..1. */
export const LockMechanism: React.FC<LockMechanismProps> = ({
  insertion = 0, wrong = false, turn = 0, cutaway = true, pins = 5,
  springs = true, housing = true, showKey = true, showShear = false,
  highlight = -1, bolt = true, ...c
}) => {
  const inserted = THREE.MathUtils.clamp(insertion, 0, 1);
  const rotation = (inserted >= 0.999 && !wrong || pins === 0) ? THREE.MathUtils.clamp(turn, 0, 1) * Math.PI / 3 : 0;
  const offset = (1 - inserted) * 4.3;
  return <Pop {...c}>
    {housing && <>
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.91, 0.91, 3.9, 64, 1, true, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]} />
          <meshStandardMaterial color={BRASS} metalness={0.6} roughness={0.33} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Back of the pin chamber. The near half is removed as an explicit cutaway. */}
      <mesh position={[-0.05, 1.22, -0.21]} castShadow><boxGeometry args={[3.25, 1.33, 0.18]} /><Metal /></mesh>
      {[-1.62, -0.95, -0.35, 0.25, 0.85, 1.5].map((x, i) =>
        <mesh key={i} position={[x, 1.22, -0.035]} castShadow><boxGeometry args={[0.12, 1.33, 0.22]} /><Metal /></mesh>)}
      <mesh position={[-0.05, 1.88, -0.04]} castShadow><boxGeometry args={[3.4, 0.13, 0.45]} /><Metal /></mesh>
      <mesh position={[0, -0.93, -0.12]} castShadow><boxGeometry args={[4.2, 0.22, 1.55]} /><Metal color="#384653" roughness={0.45} /></mesh>
    </>}
    <group rotation={[rotation, 0, 0]}>
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.65, 0.65, 3.8, 64, 1, true, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]} />
          <meshStandardMaterial color="#e3bb6d" metalness={0.4} roughness={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh position={[1.96, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.18, 48]} /><Metal color="#9caab8" />
      </mesh>
      <mesh position={[2.12, -0.37, 0]} castShadow><boxGeometry args={[0.16, 0.85, 0.23]} /><Metal color="#9caab8" /></mesh>
      {showKey && <LockKey wrong={wrong} position={[-offset, 0, 0]} />}
      {LOCK_PIN_X.slice(0, pins).map((x, i) => {
        const length = LOCK_SHEAR - LOCK_BITTING[i];
        const lift = inserted * (LOCK_BITTING[i] + 0.45 + (wrong && i === 2 ? 0.25 : 0));
        const bottom = -0.45 + lift;
        return <mesh key={i} position={[x, bottom + length / 2, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, length, 24]} />
          <Metal color={i === highlight ? '#ef7059' : '#d7b87b'} />
        </mesh>;
      })}
    </group>
    {LOCK_PIN_X.slice(0, pins).map((x, i) => {
      const lift = inserted * (LOCK_BITTING[i] + 0.45 + (wrong && i === 2 ? 0.25 : 0));
      const join = -0.45 + lift + LOCK_SHEAR - LOCK_BITTING[i];
      // Driver pins remain in the body once the plug turns.
      const driverBottom = rotation > 0 ? LOCK_SHEAR : join;
      return <group key={i} position={[x, 0, 0]}>
        <mesh position={[0, driverBottom + 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 0.54, 24]} /><Metal color={i === highlight ? '#ef7059' : STEEL} />
        </mesh>
        {springs && <CoilSpring bottom={driverBottom + 0.56} top={1.8} />}
      </group>;
    })}
    {showShear && <mesh position={[0, LOCK_SHEAR, 0.18]}>
      <boxGeometry args={[3.65, 0.018, 0.02]} /><meshBasicMaterial color="#38efda" toneMapped={false} />
    </mesh>}
    {bolt && <>
      <mesh position={[2.72 - rotation * 0.48, -0.42, -0.08]} castShadow><boxGeometry args={[0.94, 0.31, 0.5]} /><Metal color="#c3cdd5" /></mesh>
      <mesh position={[2.72 - rotation * 0.48, -0.42, 0.19]}><boxGeometry args={[0.65, 0.06, 0.025]} /><Metal color="#63717d" /></mesh>
    </>}
  </Pop>;
};
