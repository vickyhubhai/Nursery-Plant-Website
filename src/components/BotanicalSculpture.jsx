import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** A slender, curved leaf that grows from the origin toward its tip. */
function useLeafGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.2, 0.16, 0.3, 0.52, 0.19, 0.82);
    shape.bezierCurveTo(0.14, 0.96, 0.07, 1.06, 0, 1.12);
    shape.bezierCurveTo(-0.07, 1.06, -0.14, 0.96, -0.19, 0.82);
    shape.bezierCurveTo(-0.3, 0.52, -0.2, 0.16, 0, 0);

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 20,
    });
    geometry.computeVertexNormals();
    return geometry;
  }, []);
}

// Natural leaf greens are the only green in the build: they live inside the 3D plant itself.
const leaves = [
  { color: "#4a5f4a", angle: 0.2, tilt: 0.42, length: 1.02 },
  { color: "#5d7358", angle: 1.15, tilt: 0.34, length: 0.9 },
  { color: "#7d8f70", angle: 2.15, tilt: 0.5, length: 0.82 },
  { color: "#3f5541", angle: 3.05, tilt: 0.3, length: 1.06 },
  { color: "#6b8063", angle: 3.95, tilt: 0.46, length: 0.94 },
  { color: "#98a583", angle: 4.9, tilt: 0.36, length: 0.78 },
  { color: "#53694f", angle: 5.7, tilt: 0.44, length: 0.98 },
];

function Rosette() {
  const geometry = useLeafGeometry();
  const group = useRef(null);
  const stem = useRef(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const targetY = Math.sin(t * 0.22) * 0.14 + state.pointer.x * 0.4;
    const targetX = 0.34 + Math.sin(t * 0.32) * 0.04 + state.pointer.y * -0.16;
    const damp = 1 - Math.pow(0.0015, delta);
    group.current.rotation.y += (targetY - group.current.rotation.y) * damp;
    group.current.rotation.x += (targetX - group.current.rotation.x) * damp;
    group.current.position.y = Math.sin(t * 0.75) * 0.022 - 0.16;
    if (stem.current) stem.current.rotation.y = t * 0.035;
  });

  return (
    <group ref={group} scale={0.98}>
      {leaves.map((leaf, index) => (
        <group
          key={index}
          rotation={[leaf.tilt, 0, leaf.angle]}
          scale={[1, leaf.length, 1]}
        >
          <mesh geometry={geometry}>
            <meshPhysicalMaterial
              color={leaf.color}
              roughness={0.46}
              metalness={0.02}
              clearcoat={0.28}
              clearcoatRoughness={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.16, -0.006]} rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.012, 0.32, 8]} />
            <meshStandardMaterial color="#6f7f5f" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.62, 0.026]} scale={[0.055, 0.54, 0.012]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color="#c9c3a8" roughness={0.55} transparent opacity={0.4} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.13, 32, 32]} />
        <meshPhysicalMaterial color="#b8a99a" roughness={0.32} metalness={0.45} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.18, 32]} />
        <meshPhysicalMaterial color="#8f8175" roughness={0.45} metalness={0.3} />
      </mesh>

      <group ref={stem}>
        <mesh rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.92, 0.0055, 8, 128]} />
          <meshStandardMaterial color="#a48d6c" metalness={0.8} roughness={0.26} transparent opacity={0.85} />
        </mesh>
        <mesh rotation={[1.28, 0.3, 0.1]}>
          <torusGeometry args={[1.04, 0.0035, 8, 128]} />
          <meshStandardMaterial color="#b8a99a" metalness={0.35} roughness={0.45} transparent opacity={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={1.05} />
      <hemisphereLight args={["#faf8f3", "#b8a99a", 1]} />
      <directionalLight position={[3.5, 5, 5]} intensity={2.6} color="#FFF7E6" />
      <directionalLight position={[-4, 0.5, 3]} intensity={1.35} color="#A8B89A" />
      <pointLight position={[0, -1.8, 3]} intensity={1.5} color="#E8E3D2" />
      <Rosette />
    </>
  );
}

export default function BotanicalSculpture() {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0.15, 3.6], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      aria-hidden="true"
    >
      <Scene />
    </Canvas>
  );
}
