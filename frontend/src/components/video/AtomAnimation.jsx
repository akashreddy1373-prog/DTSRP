'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sphere, Stars, useTexture, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import LayerLabels from './LayerLabels';

// Abstracting an Electron Orbit
function Electron({ radius, speed, color, startAngleOffset }) {
    const ref = useRef();
    
    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() * speed + startAngleOffset;
        ref.current.position.x = Math.sin(t) * radius;
        ref.current.position.z = Math.cos(t) * radius;
        // Add a slight wobble on Y
        ref.current.position.y = Math.sin(t * 2) * (radius * 0.2);
    });

    return (
        <group ref={ref}>
            <Sphere args={[0.15, 16, 16]}>
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </Sphere>
            {/* Simple trail effect could go here */}
        </group>
    );
}

const atomLabels = [
    { title: "Proton", description: "Positively charged particle inside the nucleus.", position: [0.3, 0.3, 0.5] },
    { title: "Neutron", description: "Neutral particle providing stability to the nucleus.", position: [-0.3, -0.1, 0.4] },
    { title: "Electron", description: "Negatively charged particle orbiting the nucleus at high speeds.", position: [4, 1, 0] },
    { title: "Orbit/Shell", description: "Structured paths where electrons travel around the nucleus.", position: [2, 2, 2] }
];

export default function AtomAnimation({ onSceneChange, isPlaying, currentScene }) {
    const { camera } = useThree();
    const nucleusGroup = useRef();
    const nucleusMaterial = useRef();
    
    const [visibleLabelIndex, setVisibleLabelIndex] = useState(-1);

    // Initial setup
    useEffect(() => {
        camera.position.set(0, 5, 20);
        camera.lookAt(0, 0, 0);
    }, [camera]);

    // Handle scene transitions based on props
    useEffect(() => {
        if (!isPlaying) return;

        const tl = gsap.timeline();

        switch (currentScene) {
            case 1:
                // Scene 1: Introduction to Atom
                setVisibleLabelIndex(-1);
                gsap.fromTo(nucleusMaterial.current, 
                    { emissiveIntensity: 0 }, 
                    { emissiveIntensity: 2, duration: 2, ease: 'power2.inOut' }
                );
                
                gsap.to(camera.position, {
                    x: 0, y: 4, z: 18, duration: 4, ease: 'power1.inOut',
                    onComplete: () => {
                        gsap.delayedCall(4, () => onSceneChange(2));
                    }
                });
                break;
            case 2:
                // Scene 2: Zoom into nucleus
                gsap.to(camera.position, {
                    x: 0, y: 0.5, z: 3.5, duration: 4, ease: 'power3.inOut',
                    onComplete: () => {
                        gsap.delayedCall(2, () => onSceneChange(3));
                    }
                });
                break;
            case 3:
                // Scene 3: Show protons & neutrons
                setVisibleLabelIndex(0); // Proton
                gsap.delayedCall(3, () => {
                    setVisibleLabelIndex(1); // Neutron
                    gsap.delayedCall(4, () => {
                        setVisibleLabelIndex(-1);
                        onSceneChange(4);
                    });
                });
                break;
            case 4:
                // Scene 4: Show electron movement
                gsap.to(camera.position, {
                    x: 8, y: 3, z: 12, duration: 3, ease: 'power2.inOut',
                    onComplete: () => {
                        setVisibleLabelIndex(2); // Electron
                        gsap.delayedCall(3, () => {
                            setVisibleLabelIndex(3); // Orbit/Shell
                            gsap.delayedCall(3, () => {
                                setVisibleLabelIndex(-1);
                                onSceneChange(5);
                            });
                        });
                    }
                });
                break;
            case 5:
                // Scene 5: Summary
                gsap.to(camera.position, {
                    x: 0, y: 5, z: 22, duration: 4, ease: 'power2.out',
                    onComplete: () => {
                        gsap.delayedCall(4, () => onSceneChange('END'));
                    }
                });
                break;
            default:
                break;
        }

        return () => tl.kill();
    }, [currentScene, isPlaying, camera, onSceneChange]);

    useFrame(() => {
        if (nucleusGroup.current && currentScene < 3) {
            nucleusGroup.current.rotation.y += 0.005;
            nucleusGroup.current.rotation.x += 0.002;
        }
    });

    return (
        <group>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00ffff" />

            {/* Nucleus */}
            <group ref={nucleusGroup}>
                {/* Protons (Redish) */}
                <Sphere args={[0.4, 32, 32]} position={[0.2, 0.2, 0]}>
                    <meshStandardMaterial color="#ff3333" roughness={0.2} metalness={0.8} />
                </Sphere>
                <Sphere args={[0.4, 32, 32]} position={[-0.2, -0.1, 0.2]}>
                    <meshStandardMaterial color="#ff3333" roughness={0.2} metalness={0.8} />
                </Sphere>
                <Sphere args={[0.4, 32, 32]} position={[0, -0.2, -0.2]}>
                    <meshStandardMaterial color="#ff3333" roughness={0.2} metalness={0.8} />
                </Sphere>
                
                {/* Neutrons (Blueish) */}
                <Sphere args={[0.4, 32, 32]} position={[-0.2, 0.2, -0.1]}>
                    <meshStandardMaterial color="#3333ff" roughness={0.2} metalness={0.8} />
                </Sphere>
                <Sphere args={[0.4, 32, 32]} position={[0.2, -0.1, 0.2]}>
                    <meshStandardMaterial color="#3333ff" roughness={0.2} metalness={0.8} />
                </Sphere>
                <Sphere args={[0.4, 32, 32]} position={[0, 0.1, 0.3]}>
                    <meshStandardMaterial color="#3333ff" roughness={0.2} metalness={0.8} />
                </Sphere>

                {/* Nucleus Glow Sphere Component */}
                <Sphere args={[1.2, 32, 32]}>
                    <meshStandardMaterial 
                        ref={nucleusMaterial}
                        color="#ffffff" 
                        emissive="#aa00ff" 
                        transparent 
                        opacity={0.15} 
                        depthWrite={false}
                    />
                </Sphere>
            </group>

            {/* Electron Orbits */}
            <group rotation={[Math.PI / 4, 0, 0]}>
                <Electron radius={4} speed={2} color="#00ffff" startAngleOffset={0} />
            </group>
            <group rotation={[-Math.PI / 4, Math.PI/3, 0]}>
                <Electron radius={5} speed={1.5} color="#00ffff" startAngleOffset={Math.PI} />
            </group>
            <group rotation={[0, -Math.PI / 4, Math.PI/4]}>
                <Electron radius={6} speed={1.2} color="#00ffff" startAngleOffset={Math.PI/2} />
            </group>

            {/* Labels */}
            <LayerLabels labels={atomLabels} visibleIndex={visibleLabelIndex} />
        </group>
    );
}
