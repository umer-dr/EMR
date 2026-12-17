"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { useReducedMotion } from "framer-motion";

function OrbitField() {
  const group = useRef<Group>(null);
  const positions = useMemo(
    () =>
      Array.from({ length: 48 }, () => [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 8,
      ] as [number, number, number]),
    [],
  );

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.05;
  });

  return (
    <group ref={group}>
      {positions.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.03 + (i % 5) * 0.01}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color={i % 2 ? "#38BDF8" : "#8B5CF6"} />
        </mesh>
      ))}
    </group>
  );
}

function Core() {
  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={1.2}>
      <Sphere args={[1.15, 64, 64]} scale={1.4}>
        <MeshDistortMaterial
          color="#2563EB"
          attach="material"
          distort={0.35}
          speed={1.5}
          roughness={0.2}
          metalness={0.6}
        />
      </Sphere>
      <Sphere args={[1.5, 32, 32]} scale={1.15}>
        <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.18} />
      </Sphere>
    </Float>
  );
}

export function HeroScene() {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(37,99,235,0.35),transparent_55%)]"
      />
    );
  }

  return (
    <div className="absolute inset-0 -z-10 opacity-80" aria-hidden>
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#05070D"]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 3, 2]} intensity={1.2} color="#38BDF8" />
        <Core />
        <OrbitField />
      </Canvas>
    </div>
  );
}
