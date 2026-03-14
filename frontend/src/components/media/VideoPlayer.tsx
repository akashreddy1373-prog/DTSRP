"use client";

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Maximize } from 'lucide-react';

interface VideoPlayerProps {
    videoUrl: string;
    title: string;
}

export function VideoPlayer({ videoUrl, title }: VideoPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        setIsPlaying(false);
        setIsLoading(true);
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
            setProgress(0);
        }
    }, [videoUrl]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                videoRef.current.play();
                setIsPlaying(true);
            }
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const duration = videoRef.current.duration;
            if (isFinite(duration) && duration > 0) {
                setProgress((videoRef.current.currentTime / duration) * 100);
            }
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
            setIsLoading(false);
        }
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!videoRef.current) return;

        const duration = videoRef.current.duration;

        if (!isFinite(duration) || duration <= 0) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;

        videoRef.current.currentTime = pos * duration;
    };

    const formatTime = (seconds: number) => {
        if (!isFinite(seconds)) return "00:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (!videoUrl) {
        return (
            <div className="flex-1 rounded-xl overflow-hidden relative flex flex-col group shadow-[0_0_20px_rgba(168,85,247,0.1)] h-full bg-black border border-purple-500/30 items-center justify-center">
                <div className="flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-12 h-12 mb-6 relative">
                        <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full" />
                        <div className="absolute inset-0 border-4 border-t-purple-400 rounded-full animate-spin" style={{ animationDuration: '1.5s' }} />
                        <div className="absolute inset-2 border-2 border-cyan-500/30 rounded-full" />
                        <div className="absolute inset-2 border-2 border-b-cyan-400 rounded-full animate-spin-reverse" style={{ animationDuration: '2.5s' }} />
                    </div>
                    <p className="text-purple-300 font-outfit text-xl mb-2 font-semibold tracking-wide animate-pulse">
                        Generating educational animation...
                    </p>
                    <p className="text-purple-400/60 font-mono text-sm max-w-[250px]">
                        Please wait. Processing 3D video sequence and AI narration.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 rounded-xl overflow-hidden relative flex flex-col group shadow-[0_0_20px_rgba(168,85,247,0.1)] h-full bg-black border border-purple-500/30">
            <video
                ref={videoRef}
                src={videoUrl}
                className="w-full h-full object-cover"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                playsInline
            />

            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                    <div className="flex flex-col items-center">
                        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <div className="text-purple-400 font-mono animate-pulse">Loading video explanation...</div>
                    </div>
                </div>
            )}

            {!isPlaying && !isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <button
                        onClick={togglePlay}
                        className="relative z-10 w-24 h-24 bg-purple-600/80 hover:bg-purple-500 text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-[0_0_30px_rgba(168,85,247,0.6)]"
                    >
                        <Play className="w-10 h-10 ml-2 shadow-text" />
                    </button>
                </div>
            )}

            <div className="absolute top-4 left-4 z-10">
                <span className="bg-black/60 backdrop-blur px-3 py-1 rounded text-purple-300 text-sm font-mono border border-purple-500/30">{title}</span>
            </div>

            {/* Video Controls bar */}
            <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end">
                <div className="flex items-center space-x-6 w-full">
                    <button onClick={togglePlay} className="text-purple-400 hover:text-purple-300 transition-colors">
                        {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
                    </button>

                    {/* Progress */}
                    <div 
                        className="flex-1 h-2 bg-purple-900/50 rounded-full overflow-hidden cursor-pointer group-hover:h-3 transition-all relative" 
                        onClick={handleSeek}
                    >
                        <div className="h-full bg-purple-500 relative" style={{ width: `${progress}%` }}>
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_#fff] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>

                    <div className="text-purple-300 font-mono text-sm whitespace-nowrap">
                        {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
                    </div>

                    <button className="text-purple-400 hover:text-purple-300 transition-colors">
                        <Volume2 className="w-6 h-6" />
                    </button>
                    <button className="text-purple-400 hover:text-purple-300 transition-colors">
                        <Maximize className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
}
