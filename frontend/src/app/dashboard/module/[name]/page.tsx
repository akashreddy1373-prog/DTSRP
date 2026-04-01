"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, BookOpen, Layers, Box, Play } from 'lucide-react';
import Link from 'next/link';
import { ModelViewer } from '@/components/3d/ModelViewer';
import { VideoPlayer } from '@/components/media/VideoPlayer';
import { Button } from '@/components/ui/Button';
import { AIAssistant } from '@/components/ui/AIAssistant';

export default function ModulePage() {
    const params = useParams();
    const router = useRouter();
    const moduleName = decodeURIComponent((params?.name as string) || "Atom");

    const [modelData, setModelData] = useState<any>(null);
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationMessage, setGenerationMessage] = useState('');
    const [generationStep, setGenerationStep] = useState(1);
    const [error, setError] = useState('');

    const [selectedModes, setSelectedModes] = useState({
        interactive: true,
        video: false,
        audio: false
    });

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);

        const fetchObject = async () => {
            try {
                const res = await fetch(`http://127.0.0.1:5000/api/models/${encodeURIComponent(moduleName)}`);
                const json = await res.json();
                const data = json.data || json;
                
                if (!data || data.status === 404 || data.status === 'not_found') {
                    throw new Error("Object not found.");
                }

                if (data.status === 'generating') {
                    if (isMounted) {
                        setIsGenerating(true);
                        setGenerationMessage(data.message || 'Initializing generation...');
                        setGenerationStep(data.pipelineStep || 1);
                        setIsLoading(false);
                        pollGenerationStatus();
                    }
                    return;
                }

                if (isMounted) {
                    setModelData(data);
                }
                
                // Fetch recommendations
                const recsRes = await fetch(`http://127.0.0.1:5000/api/models/recommendations?topic=${encodeURIComponent(moduleName)}&exclude=${encodeURIComponent(moduleName)}`);
                const recsJson = await recsRes.json();
                if (isMounted) setRecommendations(recsJson);
            } catch (err: any) {
                if (isMounted) setError(err.message);
            } finally {
                if (isMounted && !isGenerating) setIsLoading(false);
            }
        };

        const pollGenerationStatus = async () => {
            if (!isMounted) return;
            try {
                const res = await fetch(`http://127.0.0.1:5000/api/models/${encodeURIComponent(moduleName)}/status`);
                const statusData = await res.json();

                if (statusData.status === 'generating') {
                    if (isMounted) {
                        setGenerationMessage(statusData.message);
                        setGenerationStep(statusData.pipelineStep);
                        setTimeout(pollGenerationStatus, 2000);
                    }
                } else if (statusData.status === 'complete') {
                    if (isMounted) {
                        setIsGenerating(false);
                        setModelData(statusData.result);
                    }
                    // Fetch recommendations after completed
                    const recsRes = await fetch(`http://127.0.0.1:5000/api/models/recommendations?topic=${encodeURIComponent(moduleName)}&exclude=${encodeURIComponent(moduleName)}`);
                    const recsJson = await recsRes.json();
                    if (isMounted) setRecommendations(recsJson);
                } else {
                    throw new Error("Generation failed.");
                }
            } catch (err: any) {
                if (isMounted) {
                    setError(err.message);
                    setIsGenerating(false);
                }
            }
        };

        fetchObject();

        return () => { isMounted = false; };
    }, [moduleName]);

    const toggleMode = (mode: keyof typeof selectedModes) => {
        setSelectedModes(prev => ({ ...prev, [mode]: !prev[mode] }));
    };

    const handleStartLearning = () => {
        const title = modelData?.name || modelData?.objectName || moduleName;
        const modelToRoute = encodeURIComponent(title);

        // Simple routing logic: prioritize interactive if selected, otherwise follow hierarchy
        if (selectedModes.interactive) {
            router.push(`/interactive-3d/${modelToRoute}`);
        } else if (selectedModes.video) {
            router.push(`/video-explanation/${modelToRoute}`);
        } else if (selectedModes.audio) {
            router.push(`/audio-explanation/${modelToRoute}`);
        } else {
            alert("Please select at least one learning mode.");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(8,145,178,0.5)]"></div>
                    <p className="text-cyan-400 font-outfit animate-pulse">Initializing Learning Module...</p>
                </div>
            </div>
        );
    }

    if (error || (!modelData && !isGenerating)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4">
                <div className="glass-panel p-10 rounded-2xl border border-red-500/30">
                    <h2 className="text-3xl font-bold text-white mb-4">Module Not Found</h2>
                    <p className="text-gray-400 mb-8 max-w-md">{error || "The learning module you requested could not be loaded."}</p>
                    <Button onClick={() => router.push('/dashboard')} className="bg-cyan-600 hover:bg-cyan-500 text-white">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Return to Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    if (isGenerating) {
        return (
            <div className="min-h-screen pb-20 pt-6 px-4 md:px-8 max-w-[1600px] mx-auto flex flex-col items-center justify-center">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-panel p-12 rounded-3xl border border-cyan-500/30 text-center max-w-xl w-full shadow-[0_0_50px_rgba(0,255,255,0.1)] relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/20 to-transparent pointer-events-none" />
                    
                    <div className="w-24 h-24 mx-auto mb-8 relative">
                        <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full" />
                        <div className="absolute inset-0 border-4 border-t-cyan-400 rounded-full animate-spin" />
                        <div className="absolute inset-2 border-4 border-purple-500/20 rounded-full" />
                        <div className="absolute inset-2 border-4 border-b-purple-400 rounded-full animate-spin-reverse" style={{ animationDuration: '3s' }} />
                        <Sparkles className="absolute inset-0 m-auto text-cyan-300 w-8 h-8 animate-pulse" />
                    </div>

                    <h2 className="text-3xl font-bold text-white mb-2 font-outfit">Synthesizing Module</h2>
                    <p className="text-cyan-400/80 mb-8 max-w-sm mx-auto">Building comprehensive educational content for <span className="text-white font-semibold">{moduleName}</span>.</p>

                    <div className="space-y-4 text-left bg-black/40 p-6 rounded-2xl border border-white/5">
                        {[
                            { step: 1, label: 'Identifying knowledge category' },
                            { step: 2, label: 'Retrieving structured components' },
                            { step: 3, label: 'Generating educational script' },
                            { step: 4, label: 'Animating 3D sequence' },
                            { step: 5, label: 'Synthesizing voice narration' }
                        ].map((s) => (
                            <div key={s.step} className="flex items-center space-x-4">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-500
                                    ${generationStep > s.step ? 'bg-green-500 text-black' : 
                                      generationStep === s.step ? 'bg-cyan-500 text-black animate-pulse shadow-[0_0_10px_#06b6d4]' : 
                                      'bg-gray-800 text-gray-500'}`}
                                >
                                    {generationStep > s.step ? '✓' : s.step}
                                </div>
                                <span className={`text-sm transition-colors duration-500 ${generationStep === s.step ? 'text-cyan-100 font-medium' : generationStep > s.step ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        );
    }

    const title = modelData?.name || modelData?.objectName || moduleName;
    const modelToRoute = encodeURIComponent(title);

    return (
        <div className="min-h-screen pb-20 pt-6 px-4 md:px-8 max-w-[1700px] mx-auto">
            {/* Header */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-8 pb-4 border-b border-white/10"
            >
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard">
                        <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-white hover:text-cyan-400">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                    </Link>
                    <div>
                        <div className="flex items-center space-x-2">
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-cyan-800 bg-cyan-950/50 text-cyan-400 uppercase tracking-wider">
                                {modelData.category || "Verified Subject"}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold font-outfit text-white leading-tight mt-1">
                            {title}
                        </h1>
                    </div>
                </div>
            </motion.div>

            {/* Hub Layout: Left (3D + Audio) | Right (Video + Start Button) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
                
                {/* LEFT COLUMN - 65% */}
                <div className="lg:col-span-8 flex flex-col space-y-8">
                    
                    {/* SECTION 1: INTERACTIVE 3D OBJECT (Largest Card) */}
                    <motion.div 
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="h-[60vh] glass-panel rounded-3xl border border-white/20 overflow-hidden relative shadow-[0_8px_32px_rgba(0,255,255,0.08)] group cursor-pointer"
                        onClick={() => router.push(`/interactive-3d/${modelToRoute}`)}
                    >
                        {/* Overlay to prompt user to click */}
                        <div className="absolute inset-0 z-20 hover:bg-black/10 transition-colors flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                             <div className="bg-cyan-500/90 text-black px-6 py-3 rounded-full font-bold flex items-center shadow-[0_0_20px_rgba(0,255,255,0.6)] transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                <Box className="w-5 h-5 mr-2" /> Enter Interactive Mode
                             </div>
                        </div>

                        <div className="absolute top-4 left-4 z-10 flex flex-col space-y-1">
                            <div className="flex items-center space-x-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-500/30">
                                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                                <span className="text-sm font-semibold text-cyan-100">Interactive {title} Model</span>
                            </div>
                        </div>
                        
                        {modelData.modelURL ? (
                            <div className="w-full h-full pointer-events-none">
                                <ModelViewer modelUrl={title} layers={modelData.layers} />
                            </div>
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-cyan-500/50 bg-black/60">
                                <Box className="w-16 h-16 mb-4 opacity-50" />
                                <p className="font-outfit text-xl">3D Model Verification Pending...</p>
                            </div>
                        )}
                    </motion.div>

                    {/* SECTION 2: AUDIO EXPLANATION */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        onClick={() => router.push(`/audio-explanation/${modelToRoute}`)}
                        className="glass-panel p-6 rounded-3xl border border-cyan-900 overflow-hidden relative group cursor-pointer hover:border-cyan-500 transition-colors bg-gradient-to-r from-black to-cyan-950/20"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-full bg-cyan-900/50 flex items-center justify-center border border-cyan-500/30 group-hover:bg-cyan-800 transition-colors">
                                    <Play className="w-6 h-6 text-cyan-400 ml-1" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white font-outfit">Audio Explanation</h3>
                                    <p className="text-gray-400 text-sm mt-1">Listen to a detailed breakdown of the {title}</p>
                                </div>
                            </div>
                            <Button className="bg-transparent border border-cyan-500 text-cyan-400 group-hover:bg-cyan-900/50 rounded-full px-6">
                                Listen Audio
                            </Button>
                        </div>
                    </motion.div>
                </div>

                {/* RIGHT COLUMN - 35% */}
                <div className="lg:col-span-4 flex flex-col space-y-8">
                    
                    {/* SECTION 3: 3D VIDEO EXPLANATION */}
                    <motion.div 
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="h-[45vh] lg:h-[450px] glass-panel rounded-3xl border border-purple-900/50 overflow-hidden relative shadow-[0_8px_32px_rgba(168,85,247,0.08)] flex flex-col"
                    >
                        <div className="p-4 border-b border-white/5 bg-black/40 flex items-center justify-between z-10 relative">
                            <h3 className="text-white font-medium flex items-center text-lg">
                                <Sparkles className="w-5 h-5 mr-2 text-purple-400" />
                                3D Video Explanation
                            </h3>
                            <span className="text-xs bg-purple-900/40 text-purple-300 px-2 py-1 rounded-full border border-purple-500/30">Verified Media</span>
                        </div>
                        
                        <div className="flex-1 relative bg-black/80 flex flex-col items-center justify-center p-6 text-center">
                            {(modelData.videoExplanationUrl || modelData.videoURL) ? (
                                <div className="w-full h-full relative group flex flex-col border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                                    <div className="absolute inset-0 pointer-events-none">
                                        <VideoPlayer videoUrl={modelData.videoExplanationUrl || modelData.videoURL} title={title} />
                                    </div>
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center space-y-3 z-20">
                                        <Link href={`/video-explanation/${modelToRoute}`}>
                                            <Button className="bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] px-8 py-3 rounded-full font-bold">
                                                <Play className="w-5 h-5 mr-2 fill-current" /> Watch Video
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="w-20 h-20 mx-auto rounded-full bg-purple-900/30 flex items-center justify-center border border-purple-500/20">
                                        <Play className="w-10 h-10 text-purple-400 ml-1 opacity-80" />
                                    </div>
                                    <p className="text-sm text-gray-400 max-w-[200px] mx-auto leading-relaxed">
                                        Procedurally generate an animated, narrated architectural breakdown linking directly to the actual 3D components.
                                    </p>
                                    <Link href={`/video-explanation/${modelToRoute}`} className="inline-block pt-2">
                                        <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border-0 rounded-full px-6">
                                            <Sparkles className="w-4 h-4 mr-2" /> Generate Video
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* SECTION 4: LEARNING MODE SELECTOR */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-panel p-6 rounded-3xl border border-white/10 flex-1 flex flex-col justify-between"
                    >
                        <div>
                            <h3 className="text-2xl font-bold text-white font-outfit mb-2">Learning Modes</h3>
                            <p className="text-sm text-gray-400 mb-6 font-light leading-relaxed">Customize your learning experience by combining interactive models, videos, and auditory explanations.</p>
                            
                            <div className="space-y-3">
                                {[
                                    { id: 'interactive', label: '3D Interactive Model', desc: 'Hands-on exploration', color: 'cyan' },
                                    { id: 'video', label: 'Animated Video', desc: 'Visual guided tour', color: 'purple' },
                                    { id: 'audio', label: 'Audio Narration', desc: 'Auditory focus', color: 'green' }
                                ].map((mode) => {
                                    const isChecked = selectedModes[mode.id as keyof typeof selectedModes];
                                    return (
                                        <label 
                                            key={mode.id} 
                                            className={`flex items-start p-3 rounded-xl border cursor-pointer transition-all duration-300
                                                ${isChecked ? `bg-${mode.color}-950/40 border-${mode.color}-500/50` : 'bg-white/5 border-transparent hover:bg-white/10'}`}
                                            onClick={(e) => { e.preventDefault(); toggleMode(mode.id as keyof typeof selectedModes); }}
                                        >
                                            <div className={`w-5 h-5 mt-0.5 rounded flex-shrink-0 flex items-center justify-center border transition-colors
                                                ${isChecked ? `bg-${mode.color}-500 border-${mode.color}-400` : 'bg-black/50 border-gray-600'}`}
                                            >
                                                {isChecked && <div className="w-2.5 h-2.5 bg-black rounded-[1px]" />}
                                            </div>
                                            <div className="ml-3">
                                                <p className={`font-semibold text-sm ${isChecked ? 'text-white' : 'text-gray-300'}`}>{mode.label}</p>
                                                <p className="text-xs text-gray-500">{mode.desc}</p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <Button 
                            onClick={handleStartLearning}
                            className="w-full mt-6 py-4 h-auto text-lg font-bold bg-white text-black hover:bg-gray-200 rounded-xl shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-transform hover:scale-[1.02]"
                        >
                            Start Learning
                        </Button>
                    </motion.div>

                </div>
            </div>

            <AIAssistant />
        </div>
    );
}
