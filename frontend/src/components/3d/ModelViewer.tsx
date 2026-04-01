"use client";

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF, Html, Float } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import React from 'react';
import { AtomModel } from './AtomModel';

// Error Boundary for the 3D model
class ModelErrorBoundary extends React.Component<{ fallback: React.ReactNode, children: React.ReactNode }, { hasError: boolean }> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: any) {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }
        return this.props.children;
    }
}

// Dynamic Model Loader
function RealModel({ url, layers }: { url: string, layers?: any[] }) {
    const { scene } = useGLTF(url);
    const meshRef = useRef<THREE.Group>(null);
    const [hoveredPart, setHoveredPart] = useState<string | null>(null);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 0.1;
            meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
        }
    });

    const handlePointerOver = (e: any) => {
        e.stopPropagation();
        if (e.object && e.object.name) {
            setHoveredPart(e.object.name);
        } else {
            setHoveredPart("Component");
        }
    };

    // Find if we have a description for this hovered part
    const currentHoverLayer = layers?.find(l => 
        hoveredPart && l.layerName.toLowerCase().includes(hoveredPart.toLowerCase()) || 
        hoveredPart && hoveredPart.toLowerCase().includes(l.layerName.toLowerCase())
    );

    return (
        <group>
            <mesh
                ref={meshRef}
                onPointerOver={handlePointerOver}
                onPointerOut={(e) => { e.stopPropagation(); setHoveredPart(null); }}
                scale={hoveredPart ? 1.02 : 1}
            >
                <primitive object={scene.clone(true)} />
            </mesh>

            {/* Interactive Tooltip HUD */}
            {hoveredPart && (
                <Html position={[0, 2.5, 0]} center as="div" className="bg-black/80 backdrop-blur-md p-4 border border-cyan-500 rounded-xl shadow-[0_0_20px_rgba(0,255,255,0.4)] w-56 text-center pointer-events-none z-50 transition-all duration-300">
                    <p className="text-cyan-300 font-bold font-outfit text-sm tracking-widest uppercase mb-1">
                        {currentHoverLayer ? currentHoverLayer.layerName : hoveredPart}
                    </p>
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent mb-2" />
                    <p className="text-gray-300 text-xs leading-relaxed">
                        {currentHoverLayer ? currentHoverLayer.layerDescription : "Scanning structural component..."}
                    </p>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-solid border-t-black/80 border-t-8 border-x-transparent border-x-8 border-b-0" />
                </Html>
            )}
        </group>
    );
}

// Fallback interactive 3D geometry simulating a complex structure (Used as default if no model found)
function FuturisticCore() {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.x += delta * 0.2;
            meshRef.current.rotation.y += delta * 0.3;
        }
    });

    return (
        <group>
            <Float speed={2} rotationIntensity={1} floatIntensity={2}>
                <mesh
                    ref={meshRef}
                    onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                    onPointerOut={() => setHover(false)}
                    scale={hovered ? 1.1 : 1}
                >
                    <icosahedronGeometry args={[2, 1]} />
                    <meshStandardMaterial
                        color="#00ffff"
                        wireframe={true}
                        emissive="#00ffff"
                        emissiveIntensity={0.5}
                    />
                </mesh>
            </Float>

            {hovered && (
                <Html position={[0, 2.5, 0]} center as="div" className="bg-black/80 backdrop-blur-md p-3 border border-cyan-500 rounded-lg shadow-[0_0_15px_rgba(0,255,255,0.5)] w-48 text-center pointer-events-none">
                    <p className="text-cyan-300 font-bold font-outfit text-sm tracking-wider uppercase">Primary Cortex Box</p>
                    <p className="text-cyan-100 text-xs mt-1">Status: Active Link</p>
                </Html>
            )}
        </group>
    );
}

export function ModelViewer({ modelUrl, activeLayer, layers }: { modelUrl?: string, activeLayer?: string, layers?: any[] }) {
    const isSpecialAtom = modelUrl?.toLowerCase() === 'atom' || modelUrl?.toLowerCase().includes('atom.glb');

    let finalUrl = '/atom.glb';
    if (modelUrl) {
        if (modelUrl.toLowerCase().endsWith('.glb')) {
            finalUrl = modelUrl;
        } else {
            finalUrl = `/${modelUrl.toLowerCase()}.glb`;
        }
    }
    const [modelStatus, setModelStatus] = useState<'loading' | 'found' | 'not-found'>(isSpecialAtom ? 'found' : 'loading');
    const [currentLayer, setCurrentLayer] = useState(activeLayer || 'All');

    useEffect(() => {
        if (activeLayer) setCurrentLayer(activeLayer);
    }, [activeLayer]);

    useEffect(() => {
        if (isSpecialAtom) return;
        // Ping the server to see if the .glb file actually exists to avoid R3F suspense crashes
        fetch(finalUrl, { method: 'HEAD' })
            .then(res => {
                if (res.ok) setModelStatus('found');
                else setModelStatus('not-found');
            })
            .catch(() => setModelStatus('not-found'));
    }, [finalUrl, isSpecialAtom]);

    return (
        <div className="w-full h-full relative">
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                <color attach="background" args={['transparent']} />

                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#b026ff" />
                <pointLight position={[-10, -10, -10]} intensity={1} color="#00ffff" />
                <directionalLight position={[0, 5, 5]} intensity={1} color="#ffffff" />

                <Suspense fallback={
                    <Html center>
                        <div className="text-cyan-400 font-mono flex flex-col items-center">
                            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-2 shadow-[0_0_10px_rgba(0,255,255,0.8)]" />
                            Initializing Data...
                        </div>
                    </Html>
                }>
                    {isSpecialAtom && <AtomModel activeLayer={currentLayer} />}
                    {!isSpecialAtom && modelStatus === 'found' && <RealModel url={finalUrl} layers={layers} />}
                    {!isSpecialAtom && modelStatus === 'not-found' && <FuturisticCore />}
                    <Environment preset="city" />
                    <ContactShadows position={[0, -3, 0]} opacity={0.4} scale={20} blur={2} far={4} />
                </Suspense>

                <OrbitControls
                    enablePan={false}
                    enableZoom={true}
                    autoRotate={!isSpecialAtom}
                    autoRotateSpeed={0.5}
                    maxDistance={15}
                    minDistance={3}
                />
            </Canvas>

            {/* Embedded Layer Controls */}
            {isSpecialAtom && (
                <div className="absolute left-2 bottom-2 z-20 flex flex-col gap-1 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                    {['All', 'Nucleus', 'Protons', 'Neutrons', 'Electron Shells', 'Electrons'].map((layer) => (
                        <button
                            key={layer}
                            onClick={(e) => { e.stopPropagation(); setCurrentLayer(layer); }}
                            className={`text-[10px] px-2 py-1 rounded font-mono border text-left
                                ${currentLayer === layer ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-black/50 border-cyan-900/50 text-cyan-600 hover:text-cyan-400 hover:border-cyan-700'}`}
                        >
                            {layer}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// Ignore errors if file doesn't exist during preload dynamically
try {
    useGLTF.preload('/atom.glb');
} catch (e) { }
