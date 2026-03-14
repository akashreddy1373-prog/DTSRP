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
                    setIsGenerating(true);
                    setGenerationMessage(data.message || 'Initializing generation...');
                    setGenerationStep(data.pipelineStep || 1);
                    setIsLoading(false);
                    return pollGenerationStatus();
                }

                setModelData(data);
                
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
                    setGenerationMessage(statusData.message);
                    setGenerationStep(statusData.pipelineStep);
                    setTimeout(pollGenerationStatus, 2000);
                } else if (statusData.status === 'complete') {
                    setIsGenerating(false);
                    setModelData(statusData.result);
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

    const title = modelData.name || modelData.objectName || moduleName;

    return (
        <div className="min-h-screen pb-20 pt-6 px-4 md:px-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-8"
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
                                {modelData.category || "General"}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold font-outfit text-white leading-tight">
                            {title}
                        </h1>
                    </div>
                </div>
            </motion.div>

            {/* Split Layout: 3D Model (Left 65%) | Video (Right 35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
                {/* 3D Model Panel */}
                <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-8 h-[50vh] lg:h-[70vh] glass-panel rounded-3xl border border-white/10 overflow-hidden relative shadow-[0_8px_32px_rgba(0,255,255,0.05)]"
                >
                    <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        <span className="text-xs font-medium text-cyan-100">Interactive 3D View</span>
                    </div>
                    
                    {modelData.modelURL ? (
                        <ModelViewer modelUrl={title} layers={modelData.layers} />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-cyan-500/50">
                            <Box className="w-16 h-16 mb-4 opacity-50" />
                            <p className="font-outfit text-xl">3D Model Unavailable</p>
                        </div>
                    )}
                </motion.div>

                {/* Video Narration Panel */}
                <motion.div 
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-4 h-[40vh] lg:h-[70vh] flex flex-col space-y-4"
                >
                    <div className="flex-1 glass-panel rounded-3xl border border-white/10 overflow-hidden relative shadow-[0_8px_32px_rgba(168,85,247,0.05)] flex flex-col">
                        <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                            <h3 className="text-white font-medium flex items-center">
                                <Play className="w-4 h-4 mr-2 text-purple-400" />
                                Explainer Video
                            </h3>
                            <span className="text-xs bg-purple-900/40 text-purple-300 px-2 py-1 rounded border border-purple-500/30">Auto-narration</span>
                        </div>
                        <div className="flex-1 relative bg-black/60 filter brightness-110">
                            {(modelData.videoExplanationUrl || modelData.videoURL) ? (
                                <VideoPlayer videoUrl={modelData.videoExplanationUrl || modelData.videoURL} title={title} />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-purple-500/50">
                                    <Play className="w-12 h-12 mb-4 opacity-50" />
                                    <p className="font-outfit text-lg">Narration Unavailable</p>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Quick Stats or Interactive Tooltip Mini-panel */}
                    <div className="h-24 glass-panel rounded-2xl border border-white/10 p-4 flex items-center justify-center bg-gradient-to-r from-cyan-950/30 to-purple-950/30">
                        <p className="text-sm text-center text-cyan-200/70 italic flex items-center">
                            <Sparkles className="w-4 h-4 mr-2 text-yellow-400" />
                            Hover over parts of the 3D model to see detailed structural information.
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Concept Summary & Details */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
            >
                <div className="glass-panel p-8 rounded-3xl border border-white/10">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-2 bg-cyan-900/30 rounded-lg border border-cyan-500/30">
                            <BookOpen className="w-5 h-5 text-cyan-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-white font-outfit">Concept Overview</h2>
                    </div>
                    <p className="text-lg text-gray-300 leading-relaxed font-light">
                        {modelData.description || "Detailed description for this module is currently being generated. Check back shortly for complete structural overviews."}
                    </p>
                </div>

                <div className="glass-panel p-8 rounded-3xl border border-white/10">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-2 bg-purple-900/30 rounded-lg border border-purple-500/30">
                            <Layers className="w-5 h-5 text-purple-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-white font-outfit">Key Components</h2>
                    </div>
                    {modelData.layers && modelData.layers.length > 0 ? (
                        <ul className="space-y-4">
                            {modelData.layers.map((layer: any, idx: number) => (
                                <li key={idx} className="flex flex-col">
                                    <span className="text-cyan-300 font-semibold text-lg">{layer.layerName}</span>
                                    <span className="text-gray-400 text-sm mt-1">{layer.layerDescription}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400 italic">Component breakdown not available for this module.</p>
                    )}
                </div>
            </motion.div>

            {/* AI Recommendations */}
            {recommendations.length > 0 && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="border-t border-white/10 pt-12"
                >
                    <div className="flex items-center space-x-3 mb-8">
                        <Sparkles className="w-6 h-6 text-yellow-400" />
                        <h2 className="text-3xl font-bold text-white font-outfit">You may also like</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {recommendations.map((rec, idx) => (
                            <Link href={`/dashboard/module/${encodeURIComponent(rec.name)}`} key={idx}>
                                <div className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-cyan-500/50 hover:bg-white/5 transition-all duration-300 group cursor-pointer">
                                    <span className="text-xs px-2 py-1 rounded bg-black/40 text-gray-400 font-mono mb-3 inline-block border border-white/5">
                                        {rec.category}
                                    </span>
                                    <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                                        {rec.name}
                                    </h3>
                                    <div className="mt-4 text-cyan-500/50 text-sm group-hover:translate-x-2 transition-transform flex items-center">
                                        Explore <ArrowLeft className="w-4 h-4 ml-1 rotate-180" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </motion.div>
            )}

            <AIAssistant />
        </div>
    );
}
