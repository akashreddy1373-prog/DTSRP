'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Play, Pause, FastForward, Rewind, Download } from 'lucide-react';
import AtomAnimation from './AtomAnimation';
import { audioNarration } from './AudioNarration';

export default function VideoExplanationPage({ modelName, initialData }) {
    // If we already have a generated video URL, just play it
    const [videoUrl, setVideoUrl] = useState(initialData?.videoURL || null);
    
    // Live Generation States
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentScene, setCurrentScene] = useState(0);
    const [isGenerating, setIsGenerating] = useState(false); // True during first view to record
    const [generationProgress, setGenerationProgress] = useState(0);

    const canvasRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    // Optional: Only record if the videoUrl doesn't exist AND user hits play for the first time
    const startRecording = () => {
        if (!canvasRef.current) return;
        
        setIsGenerating(true);
        chunksRef.current = [];

        try {
            // Get WebGL canvas stream
            const canvasStream = canvasRef.current.captureStream(30); // 30 FPS
            
            // Note: capturing speech synthesis output directly into a MediaRecorder stream 
            // is not natively supported by all browsers uniformly without tricky audio routing.
            // For a robust implementation, we often save the live generated canvas video 
            // and use an external TTS service (like ElevenLabs or AWS Polly) to get an MP3
            // to mux together on the backend. 
            // For now, we capture what we can from the canvas visually.
            
            const options = { mimeType: 'video/webm; codecs=vp9' };
            const mediaRecorder = new MediaRecorder(canvasStream, options);

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = uploadVideo;

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start(1000); // collect chunks every second
        } catch (err) {
            console.error("Failed to start recording:", err);
            setIsGenerating(false); // Fallback to just live viewing
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        setIsGenerating(false);
    };

    const uploadVideo = async () => {
        if (chunksRef.current.length === 0) return;
        
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        
        // Convert Blob to File
        const file = new File([blob], `${modelName}-explanation.webm`, { type: 'video/webm' });
        const formData = new FormData();
        formData.append('video', file);

        try {
            setGenerationProgress(100);
            const res = await fetch(`/api/objects/${modelName}/upload-video`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.videoURL) {
                setVideoUrl(data.videoURL);
            }
        } catch (error) {
            console.error('Failed to upload generated video', error);
        }
    };

    // Central Scene Orchestrator
    const handleSceneChange = (sceneNumber) => {
        if (sceneNumber === 'END') {
            setIsPlaying(false);
            setCurrentScene(0);
            stopRecording();
            audioNarration?.stop();
            return;
        }

        setCurrentScene(sceneNumber);
        setGenerationProgress(Math.floor((sceneNumber / 5) * 90)); // Max 90% during recording, 100 on upload

        // Narration Script sync
        if (audioNarration) {
            let text = "";
            switch (sceneNumber) {
                case 1:
                    text = "An atom is the basic building block of all matter. It consists of a central nucleus surrounded by a cloud of orbiting electrons.";
                    break;
                case 2:
                    text = "Let's zoom into the nucleus, the incredibly dense core at the center of the atom.";
                    break;
                case 3:
                    text = "Inside the nucleus, we find positively charged Protons, and Neutrons, which carry no charge but provide critical stability.";
                    break;
                case 4:
                    text = "Surrounding the nucleus are Electrons. These negatively charged particles move in structured orbits or shells at incredibly high speeds.";
                    break;
                case 5:
                    text = "Together, the nucleus and its orbiting electrons form a complete atom, perfectly balancing forces to create the stable matter of our universe.";
                    break;
            }
            if (text) audioNarration.speak(text);
        }
    };

    const handlePlayPause = () => {
        if (!isPlaying && !videoUrl && currentScene === 0) {
            // First time playing a generated live stream
            startRecording();
            setIsPlaying(true);
            handleSceneChange(1); // Kick off scene 1
        } else if (!isPlaying) {
            setIsPlaying(true);
            audioNarration?.resume();
            
            // If paused mid-scene, just resume
            if (currentScene === 0) handleSceneChange(1);
        } else {
            setIsPlaying(false);
            audioNarration?.pause();
        }
    };

    // Render static video player if video was already cached/uploaded
    if (videoUrl && !isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 p-6">
                <div className="w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-gray-800 bg-black">
                    <video 
                        src={videoUrl} 
                        controls 
                        autoPlay 
                        className="w-full aspect-video object-cover"
                    />
                </div>
                <div className="mt-8 text-center text-gray-400">
                    <p>Playing cached generated video for {modelName}</p>
                </div>
            </div>
        );
    }

    // Live Generation 3D Player
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 p-6 relative">
            {/* Top Bar for Generation Status */}
            {isGenerating && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-4 bg-black/60 backdrop-blur-md px-6 py-3 rounded-full border border-blue-500/30">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-white font-medium tracking-wide">
                        Generating Educational Video ({generationProgress}%)
                    </span>
                </div>
            )}

            {/* 3D Canvas App */}
            <div className="w-full max-w-5xl aspect-video rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,100,255,0.1)] border border-gray-800 bg-black relative">
                <Canvas 
                    ref={canvasRef}
                    gl={{ preserveDrawingBuffer: true, antialias: true }} 
                    className="w-full h-full"
                >
                    {/* Switch based on model type later, hardcoded to Atom for MVP */}
                    {modelName.toLowerCase() === 'atom' && (
                        <AtomAnimation 
                            isPlaying={isPlaying} 
                            currentScene={currentScene} 
                            onSceneChange={handleSceneChange} 
                        />
                    )}
                </Canvas>

                {/* Custom Overlay Player Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6 text-white text-lg">
                            <span className="font-semibold">{modelName} Explanation</span>
                            <span className="text-gray-400 text-sm">Scene {currentScene} / 5</span>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                            <button className="text-gray-400 hover:text-white transition-colors">
                                <Rewind size={24} />
                            </button>
                            <button 
                                onClick={handlePlayPause}
                                className="w-14 h-14 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
                            >
                                {isPlaying ? <Pause size={28} /> : <Play size={28} className="translate-x-0.5" />}
                            </button>
                            <button className="text-gray-400 hover:text-white transition-colors">
                                <FastForward size={24} />
                            </button>
                        </div>

                        <div className="flex items-center space-x-4">
                            {/* Dummy icon for now, could be volume or fullscreen */}
                            <Download size={20} className="text-gray-500" />
                        </div>
                    </div>
                </div>
            </div>
            
            <p className="mt-8 text-center text-gray-500 max-w-2xl text-sm">
                This interactive visualization uses WebGL and GSAP animations to procedurally generate a high-quality educational breakdown. The session is automatically recorded and cached.
            </p>
        </div>
    );
}
