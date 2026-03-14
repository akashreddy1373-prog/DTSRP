"use client";

import { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

// Enum for the distance-based Zoom Levels as specified by the user
enum ZoomLevel {
    LEVEL_1_WHOLE = 1,     // Far: Everything
    LEVEL_2_SHELLS = 2,    // Mid-Far: Electron Shells visible
    LEVEL_3_ELECTRONS = 3, // Mid: Electrons orbiting visible clearly
    LEVEL_4_NUCLEUS = 4,   // Close: Nucleus visible, shells fade out
    LEVEL_5_INSIDE_NUCLEUS = 5 // Macro: Inside nucleus, protons/neutrons distinct
}

const Electron = ({ radius, speed, angleOffset, color, activeLayer, isVisible }: { radius: number, speed: number, angleOffset: number, color: string, activeLayer?: string, isVisible: boolean }) => {
    const groupRef = useRef<THREE.Group>(null);
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        if (groupRef.current) {
            const time = state.clock.getElapsedTime() * speed;
            const x = Math.cos(time + angleOffset) * radius;
            const z = Math.sin(time + angleOffset) * radius;
            groupRef.current.position.set(x, 0, z);
        }
    });

    if (!isVisible) return null;

    const isFaded = activeLayer && activeLayer !== 'Electrons' && activeLayer !== 'All';
    const opacity = isFaded ? 0.2 : 1;

    return (
        <group ref={groupRef}>
            <mesh
                ref={meshRef}
                onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                onPointerOut={(e) => { setHover(false); }}
            >
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={hovered ? 3 : 2} // High emissive triggers Bloom
                    transparent
                    opacity={opacity}
                    toneMapped={false}
                />
            </mesh>

            {hovered && !isFaded && (
                <Html center className="pointer-events-none z-50">
                    <div className="bg-black/80 backdrop-blur-md px-2 py-1 border border-cyan-500 rounded text-xs text-cyan-300 font-mono shadow-[0_0_10px_rgba(0,255,255,0.5)] whitespace-nowrap">
                        Electron: Negative Charge
                    </div>
                </Html>
            )}
        </group>
    );
};

const ElectronShell = ({ radius, activeLayer, isVisible }: { radius: number, activeLayer?: string, isVisible: boolean }) => {
    if (!isVisible) return null;

    const isFaded = activeLayer && activeLayer !== 'Electron Shells' && activeLayer !== 'All';
    const isHighlight = activeLayer === 'Electron Shells';
    const opacity = isHighlight ? 0.6 : (isFaded ? 0.05 : 0.2);

    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={opacity} side={THREE.DoubleSide} />
        </mesh>
    );
}

const NucleusParticle = ({ position, type, activeLayer, isVisible }: { position: [number, number, number], type: 'proton' | 'neutron', activeLayer?: string, isVisible: boolean }) => {
    const [hovered, setHover] = useState(false);

    if (!isVisible) return null;

    const isProton = type === 'proton';
    const color = isProton ? '#ff0000' : '#888888'; // Gray for neutron per spec
    const emissiveColor = isProton ? '#ff0000' : '#444444';

    const isNucleusActive = activeLayer === 'Nucleus';
    const isParticleActive = activeLayer === (isProton ? 'Protons' : 'Neutrons');
    const isFaded = activeLayer && !isParticleActive && !isNucleusActive && activeLayer !== 'All';

    const opacity = isFaded ? 0.2 : 1;

    return (
        <group position={position}>
            <mesh
                onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                onPointerOut={(e) => { setHover(false); }}
            >
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshStandardMaterial
                    color={color}
                    emissive={emissiveColor}
                    emissiveIntensity={hovered ? 1.5 : 0.8}
                    transparent
                    opacity={opacity}
                    roughness={0.7}
                />
            </mesh>

            {hovered && !isFaded && (
                <Html center className="pointer-events-none z-50 transition-opacity duration-300">
                    <div className={`bg-black/90 backdrop-blur-md px-2 py-1 border ${isProton ? 'border-red-500 text-red-300 shadow-[0_0_10px_rgba(255,0,0,0.5)]' : 'border-gray-500 text-gray-300 shadow-[0_0_10px_rgba(128,128,128,0.5)]'} rounded text-xs font-mono whitespace-nowrap`}>
                        {isProton ? "Proton: Positive Charge" : "Neutron: Neutral Particle"}
                    </div>
                </Html>
            )}
        </group>
    );
};

export const AtomModel = ({ activeLayer = 'All' }: { activeLayer?: string }) => {
    const groupRef = useRef<THREE.Group>(null);
    const nucleusGroupRef = useRef<THREE.Group>(null);
    const [zoomLevel, setZoomLevel] = useState<ZoomLevel>(ZoomLevel.LEVEL_1_WHOLE);
    const { camera } = useThree();

    const { protons, neutrons } = useMemo(() => {
        const protons: [number, number, number][] = [];
        const neutrons: [number, number, number][] = [];
        const protonCount = 18;
        const neutronCount = 22;
        const coreRadius = 0.8;

        for (let i = 0; i < protonCount; i++) {
            const r = coreRadius * Math.cbrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;
            const phi = Math.acos(2 * Math.random() - 1);
            protons.push([
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            ]);
        }

        for (let i = 0; i < neutronCount; i++) {
            const r = coreRadius * Math.cbrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;
            const phi = Math.acos(2 * Math.random() - 1);
            neutrons.push([
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            ]);
        }

        return { protons, neutrons };
    }, []);

    useFrame((state, delta) => {
        if (groupRef.current) {
            groupRef.current.rotation.x += delta * 0.02;
            groupRef.current.rotation.y += delta * 0.05;
        }
        if (nucleusGroupRef.current) {
            nucleusGroupRef.current.rotation.y += delta * 0.1;
            nucleusGroupRef.current.rotation.x += delta * 0.05;
        }

        // Calculate Distance to determine LOD Zoom Level dynamically
        const distance = state.camera.position.distanceTo(new THREE.Vector3(0, 0, 0));

        let newZoomLevel = ZoomLevel.LEVEL_1_WHOLE;
        if (distance < 2.5) {
            newZoomLevel = ZoomLevel.LEVEL_5_INSIDE_NUCLEUS;
        } else if (distance < 5.0) {
            newZoomLevel = ZoomLevel.LEVEL_4_NUCLEUS;
        } else if (distance < 8.0) {
            newZoomLevel = ZoomLevel.LEVEL_3_ELECTRONS;
        } else if (distance < 12.0) {
            newZoomLevel = ZoomLevel.LEVEL_2_SHELLS;
        }

        if (newZoomLevel !== zoomLevel) {
            setZoomLevel(newZoomLevel);
        }
    });

    const isNucleusActive = activeLayer === 'Nucleus';
    const isProtonsActive = activeLayer === 'Protons';
    const isNeutronsActive = activeLayer === 'Neutrons';

    const showNucleusDesc = isNucleusActive || isProtonsActive || isNeutronsActive;

    // Electrons for shells: K (2), L (8), M (8)
    const shell1Radius = 2.5;
    const shell2Radius = 4.0;
    const shell3Radius = 5.5;

    // Visibility Flags based strictly on Zoom Level per user specs
    const showShells = zoomLevel <= ZoomLevel.LEVEL_3_ELECTRONS;
    const showElectrons = zoomLevel <= ZoomLevel.LEVEL_3_ELECTRONS; // Hidden at Level 4/5 (nucleus close-ups)
    const glowNucleus = zoomLevel <= ZoomLevel.LEVEL_4_NUCLEUS; // Glow fades out when fully inside Level 5

    return (
        <group ref={groupRef}>
            {/* Advanced Lighting */}
            <ambientLight intensity={0.5} />
            <pointLight position={[0, 0, 0]} intensity={3} distance={15} color="#ffa500" decay={1.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

            {/* Post Processing for Glow */}
            <EffectComposer>
                <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
            </EffectComposer>

            {/* Nucleus */}
            <group ref={nucleusGroupRef}>
                {protons.map((pos, i) => <NucleusParticle key={`p-${i}`} position={pos} type="proton" activeLayer={activeLayer} isVisible={true} />)}
                {neutrons.map((pos, i) => <NucleusParticle key={`n-${i}`} position={pos} type="neutron" activeLayer={activeLayer} isVisible={true} />)}

                {/* Nucleus Cluster Glow (orange) */}
                {glowNucleus && (
                    <mesh>
                        <sphereGeometry args={[1.1, 32, 32]} />
                        <meshBasicMaterial color="#ffa500" transparent opacity={showNucleusDesc ? 0.4 : 0.15} />
                    </mesh>
                )}
            </group>

            {/* Electron Shell 1 (K) */}
            <group rotation={[Math.PI / 4, 0, 0]}>
                <ElectronShell radius={shell1Radius} activeLayer={activeLayer} isVisible={showShells} />
                {Array.from({ length: 2 }).map((_, i) => (
                    <Electron key={`e1-${i}`} radius={shell1Radius} speed={1.5} angleOffset={(i / 2) * Math.PI * 2} color="#00ffff" activeLayer={activeLayer} isVisible={showElectrons} />
                ))}
            </group>

            {/* Electron Shell 2 (L) */}
            <group rotation={[-Math.PI / 4, Math.PI / 3, 0]}>
                <ElectronShell radius={shell2Radius} activeLayer={activeLayer} isVisible={showShells} />
                {Array.from({ length: 8 }).map((_, i) => (
                    <Electron key={`e2-${i}`} radius={shell2Radius} speed={1.0} angleOffset={(i / 8) * Math.PI * 2} color="#00ffff" activeLayer={activeLayer} isVisible={showElectrons} />
                ))}
            </group>

            {/* Electron Shell 3 (M) */}
            <group rotation={[0, 0, Math.PI / 3]}>
                <ElectronShell radius={shell3Radius} activeLayer={activeLayer} isVisible={showShells} />
                {Array.from({ length: 8 }).map((_, i) => (
                    <Electron key={`e3-${i}`} radius={shell3Radius} speed={0.6} angleOffset={(i / 8) * Math.PI * 2} color="#00ffff" activeLayer={activeLayer} isVisible={showElectrons} />
                ))}
            </group>
        </group>
    );
};
