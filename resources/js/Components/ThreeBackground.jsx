import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function AnimatedSphere() {
    const meshRef = useRef();

    useFrame((state) => {
        meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
        meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    });

    return (
        <Sphere ref={meshRef} args={[1, 100, 200]} scale={2.5}>
            <MeshDistortMaterial
                color="#4F46E5"
                attach="material"
                distort={0.5}
                speed={2}
                roughness={0.2}
            />
        </Sphere>
    );
}

export default function ThreeBackground() {
    return (
        <div className="fixed inset-0 -z-10">
            <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                <AnimatedSphere />
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 via-purple-900/20 to-black/40" />
        </div>
    );
}
