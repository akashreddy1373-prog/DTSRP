"use client";

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Volume2, Sparkles, AudioLines } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { audioNarration } from '@/components/video/AudioNarration';

const speakText = (text: string, onEnd?: () => void) => audioNarration?.speak(text, onEnd);
const pauseSpeech = () => audioNarration?.pause();
const resumeSpeech = () => audioNarration?.resume();
const stopSpeech = () => audioNarration?.stop();
const getSpeechSynthesisStatus = () => ({ paused: audioNarration?.synth?.paused || false });

export default function AudioExplanationPage() {
    const params = useParams();
    const router = useRouter();
    const moduleName = decodeURIComponent((params?.name as string) || "Atom");
    
    const [modelData, setModelData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Audio Player State
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTextIndex, setCurrentTextIndex] = useState(0);
    
    // Narration Script Segments
    const [scriptSegments, setScriptSegments] = useState<{title: string, text: string}[]>([]);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const fetchObject = async () => {
            try {
                const res = await fetch(`http://127.0.0.1:5000/api/models/${encodeURIComponent(moduleName)}`);
                const json = await res.json();
                const data = json.data || json;
                
                if (!data || data.status === 404 || data.status === 'not_found') {
                    throw new Error("Object not found.");
                }
                setModelData(data);
                
                // Build a script based on the description and layers
                const segments = [];
                if (data.description) {
                    segments.push({ title: "Overview", text: data.description });
                } else {
                    segments.push({ title: "Overview", text: `This is an audio explanation of the ${data.name || moduleName}.`});
                }
                
                if (data.layers && data.layers.length > 0) {
                    data.layers.forEach((layer: any) => {
                        segments.push({ title: layer.layerName, text: layer.layerDescription });
                    });
                }
                setScriptSegments(segments);
                
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchObject();
        
        // Cleanup speech on unmount
        return () => {
             stopSpeech();
             if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
        };
    }, [moduleName]);

    const title = modelData?.name || modelData?.objectName || moduleName;

    // Audio Control Logic
    const togglePlayPause = () => {
        if (!isPlaying) {
            playCurrentSegment();
        } else {
            pauseSpeech();
            setIsPlaying(false);
            if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
        }
    };

    const playCurrentSegment = () => {
        if (scriptSegments.length === 0) return;
        
        const status = getSpeechSynthesisStatus();
        if (status.paused) {
             resumeSpeech();
             setIsPlaying(true);
             startProgressTracker();
        } else {
             // Stop any existing speech before starting new
             stopSpeech();
             setIsPlaying(true);
             setProgress(0);
             
             speakText(scriptSegments[currentTextIndex].text, () => {
                 // onEnd Callback
                 handleNextSegment();
             });
             startProgressTracker();
        }
    };
    
    const handleNextSegment = () => {
        if (currentTextIndex < scriptSegments.length - 1) {
            setCurrentTextIndex(prev => prev + 1);
            setProgress(0);
            if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
            // Optional: Auto-play next segment immediately or after short delay
            setTimeout(() => {
                 // We need to fetch the newly updated text index manually since the timeout captures the old state, 
                 // but since we update it in dependency cycle, triggering a separate effect is safer.
                 // For now, we rely on the useEffect below to auto-play when currentTextIndex changes and we are 'isPlaying'.
            }, 500);
        } else {
            // Reached end of script
            setIsPlaying(false);
            setProgress(100);
            if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
        }
    };
    
    // Auto-play next segment when index changes
    useEffect(() => {
        if (isPlaying && scriptSegments.length > 0) {
            stopSpeech();
            setProgress(0);
            speakText(scriptSegments[currentTextIndex].text, handleNextSegment);
            startProgressTracker();
        }
    }, [currentTextIndex]);

    const handlePreviousSegment = () => {
         if (currentTextIndex > 0) {
             setCurrentTextIndex(prev => prev - 1);
         } else {
             // Reset current segment if at start
             stopSpeech();
             setProgress(0);
             if (isPlaying) {
                speakText(scriptSegments[0].text, handleNextSegment);
             }
         }
    };

    const startProgressTracker = () => {
        if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = setInterval(() => {
            setProgress(prev => Math.min(prev + (100 / (scriptSegments[currentTextIndex]?.text.length || 100)) * 5, 99));
        }, 300);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
                <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error || !modelData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4">
                <h2 className="text-3xl font-bold text-white mb-4">Module Not Found</h2>
                <Button onClick={() => router.push('/dashboard')} className="bg-cyan-600 hover:bg-cyan-500 text-white">
                    Return to Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-20 pt-6 px-4 md:px-8 max-w-[1200px] mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-12">
                <div className="flex items-center space-x-4">
                    <button onClick={() => router.back()} className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-white hover:text-cyan-400">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-green-800 bg-green-950/50 text-green-400 uppercase tracking-wider">
                            Audio Mode
                        </span>
                        <h1 className="text-3xl md:text-4xl font-bold font-outfit text-white leading-tight mt-1">
                            {title}
                        </h1>
                    </div>
                </div>
            </motion.div>

            {/* Main Audio Player Card */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-3xl mx-auto glass-panel p-8 md:p-12 rounded-[2.5rem] border border-green-900/50 shadow-[0_20px_60px_rgba(34,197,94,0.05)] relative overflow-hidden"
            >
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-green-500/10 blur-[100px] rounded-full mix-blend-screen" />
                    <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-cyan-500/10 blur-[100px] rounded-full mix-blend-screen" />
                </div>

                {/* Animated Visualizer Circle */}
                <div className="relative z-10 flex flex-col items-center mb-12">
                    <div className={`relative w-48 h-48 sm:w-64 sm:h-64 rounded-full flex items-center justify-center transition-all duration-700
                        ${isPlaying ? 'shadow-[0_0_50px_rgba(34,197,94,0.3)]' : 'shadow-[0_0_20px_rgba(0,0,0,0.5)]'}`}
                    >
                        {/* Outer rotating rings */}
                        <div className={`absolute inset-0 rounded-full border border-green-500/20 ${isPlaying ? 'animate-spin-slow' : ''}`} />
                        <div className={`absolute inset-2 rounded-full border border-cyan-500/20 ${isPlaying ? 'animate-spin-reverse-slow' : ''}`} />
                        <div className={`absolute inset-4 rounded-full bg-black/40 border border-white/5 backdrop-blur-md flex items-center justify-center`} />
                        
                        {/* Center Icon / Pulsing wave */}
                        <AudioLines className={`w-20 h-20 sm:w-24 sm:h-24 text-green-400 transition-all duration-300
                            ${isPlaying ? 'scale-110 opacity-100 drop-shadow-[0_0_15px_rgba(34,197,94,0.8)]' : 'scale-90 opacity-50'}`} 
                        />
                        
                        {/* Sound Wave Bars Simulation */}
                        {isPlaying && (
                            <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-20 pointer-events-none">
                                {[1,2,3,4,5,6,7].map((i) => (
                                    <div key={i} className="w-2 bg-green-400 rounded-full animate-soundwave" style={{
                                        height: `${Math.random() * 60 + 20}%`,
                                        animationDelay: `${i * 0.1}s`
                                    }}/>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Now Playing Info */}
                <div className="relative z-10 text-center mb-10">
                    <h3 className="text-sm font-mono text-green-400 mb-2 tracking-widest uppercase">
                        Part {currentTextIndex + 1} of {scriptSegments.length}
                    </h3>
                    <h2 className="text-2xl font-bold text-white font-outfit mb-3">
                        {scriptSegments[currentTextIndex]?.title || 'Loading Narrative...'}
                    </h2>
                    <p className="text-gray-400 text-sm max-w-lg mx-auto leading-relaxed h-16 overflow-hidden text-ellipsis line-clamp-3">
                        {scriptSegments[currentTextIndex]?.text || '...'}
                    </p>
                </div>

                {/* Progress Bar */}
                <div className="relative z-10 w-full bg-white/5 rounded-full h-2 mb-8 cursor-pointer overflow-hidden border border-white/5">
                    <motion.div 
                        className="h-full bg-gradient-to-r from-green-500 to-cyan-500 relative"
                        style={{ width: `${progress}%` }}
                        transition={{ ease: "linear", duration: 0.3 }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(34,197,94,0.8)] transform translate-x-1/2" />
                    </motion.div>
                </div>

                {/* Controls */}
                <div className="relative z-10 flex items-center justify-center space-x-6 sm:space-x-10">
                    <button onClick={handlePreviousSegment} disabled={currentTextIndex === 0 && progress === 0}
                        className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed">
                        <SkipBack className="w-6 h-6 sm:w-8 sm:h-8" />
                    </button>
                    
                    <button onClick={togglePlayPause} 
                        className="w-16 h-16 sm:w-20 sm:h-20 bg-green-500 hover:bg-green-400 text-black rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.4)] transition-transform hover:scale-105 active:scale-95">
                        {isPlaying ? <Pause className="w-8 h-8 sm:w-10 sm:h-10 fill-current" /> : <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-current" />}
                    </button>
                    
                    <button onClick={() => { stopSpeech(); handleNextSegment(); }} disabled={currentTextIndex === scriptSegments.length - 1}
                        className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed">
                        <SkipForward className="w-6 h-6 sm:w-8 sm:h-8" />
                    </button>
                </div>

            </motion.div>

        </div>
    );
}
