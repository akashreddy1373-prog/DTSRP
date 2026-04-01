"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Maximize, Target, Info, Crosshair, Layers } from 'lucide-react';
import Link from 'next/link';
import { ModelViewer } from '@/components/3d/ModelViewer';

export default function Interactive3DPage() {
    const params = useParams();
    const router = useRouter();
    const moduleName = decodeURIComponent((params?.name as string) || "Atom");
    
    const [modelData, setModelData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Interactive State
    const [activeLayer, setActiveLayer] = useState<string>('All');
    const [isControlsExpanded, setIsControlsExpanded] = useState(true);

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
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchObject();
    }, [moduleName]);

    const title = modelData?.name || modelData?.objectName || moduleName;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black">
                <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_15px_rgba(0,255,255,0.5)]"></div>
            </div>
        );
    }

    if (error || !modelData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black text-center px-4">
                <h2 className="text-3xl font-bold text-white mb-4">Module Not Found</h2>
                <button onClick={() => router.push('/dashboard')} className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-full transition-colors">
                    Return to Dashboard
                </button>
            </div>
        );
    }

    // Default layers if none provided by backend
    const availableLayers = modelData.layers?.length > 0 
        ? ['All', ...modelData.layers.map((l:any) => l.layerName)]
        : ['All'];

    // For the hardcoded 'Atom' case which has special internal layers in its component
    const layerOptions = title.toLowerCase() === 'atom' 
        ? ['All', 'Nucleus', 'Protons', 'Neutrons', 'Electron Shells', 'Electrons']
        : availableLayers;


    const activeLayerObj = modelData.layers?.find((l:any) => l.layerName === activeLayer);

    return (
        <div className="h-screen w-full relative bg-black overflow-hidden flex flex-col">
            
            {/* Top Navigation Bar Float */}
            <motion.div 
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="absolute top-0 left-0 w-full p-4 z-40 flex items-center justify-between"
            >
                <div className="flex items-center space-x-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 shadow-xl">
                    <button onClick={() => router.back()} className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-white hover:text-cyan-400">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-cyan-800 text-cyan-400 uppercase tracking-wider block w-max mb-0.5">
                            Interactive Explorer
                        </span>
                        <h1 className="text-xl font-bold font-outfit text-white leading-none">
                            {title}
                        </h1>
                    </div>
                </div>

                <div className="bg-black/60 backdrop-blur-md p-2 rounded-2xl border border-white/10 shadow-xl flex items-center space-x-2">
                     <button className="p-2.5 text-gray-400 hover:text-cyan-400 hover:bg-white/5 rounded-xl transition-all tooltip-trigger relative group">
                        <Maximize className="w-5 h-5" />
                     </button>
                </div>
            </motion.div>

            {/* Main 3D Canvas Area */}
            <div className="flex-1 w-full h-full relative z-0">
                {modelData.modelURL ? (
                    <ModelViewer modelUrl={title} layers={modelData.layers} activeLayer={activeLayer} />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-cyan-500/50">
                        <Target className="w-24 h-24 mb-6 opacity-20" />
                        <h2 className="text-2xl font-outfit animate-pulse">Initializing 3D Spatial Grid...</h2>
                    </div>
                )}
                
                {/* Embedded Crosshair HUD */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-30 mix-blend-screen z-10 flex items-center justify-center">
                    <Crosshair className="w-16 h-16 text-cyan-400 animate-spin-slow" />
                </div>
            </div>

            {/* Bottom HUD & Layer Controls */}
            <motion.div 
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl z-40"
            >
                <div className="glass-panel backdrop-blur-xl border border-cyan-500/30 rounded-3xl p-4 shadow-[0_0_30px_rgba(0,255,255,0.15)] flex flex-col md:flex-row gap-4 items-center">
                    
                    {/* Layer Isolation Panel */}
                    <div className="flex-1 w-full relative">
                        <div className="flex items-center justify-between mb-3 px-2">
                             <div className="flex items-center space-x-2 text-cyan-400">
                                 <Layers className="w-4 h-4" />
                                 <h3 className="text-sm font-bold font-outfit uppercase tracking-widest">Structural Layers</h3>
                             </div>
                             <button onClick={() => setIsControlsExpanded(!isControlsExpanded)} className="md:hidden text-gray-500">
                                {isControlsExpanded ? 'Collapse' : 'Expand'}
                             </button>
                        </div>
                        
                        <AnimatePresence>
                            {(isControlsExpanded || window.innerWidth >= 768) && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="flex flex-wrap gap-2 overflow-hidden"
                                >
                                    {layerOptions.map((layer: string) => (
                                        <button
                                            key={layer}
                                            onClick={() => setActiveLayer(layer)}
                                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 border
                                                ${activeLayer === layer 
                                                    ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(0,255,255,0.4)] scale-105' 
                                                    : 'bg-black/50 text-gray-400 border-white/10 hover:border-cyan-500/50 hover:text-cyan-300'
                                                }`}
                                        >
                                            {layer}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Active Layer Details Panel (if zooming or explicitly selected and data exists) */}
                    <div className="w-full md:w-[350px] bg-black/60 border border-white/10 rounded-2xl p-4 flex flex-col justify-center min-h-[100px] shrink-0">
                         <div className="flex items-start space-x-3">
                             <div className="p-2 bg-cyan-950 rounded-lg text-cyan-400 shrink-0">
                                 <Info className="w-5 h-5" />
                             </div>
                             <div>
                                 <h4 className="text-cyan-300 font-bold mb-1 text-sm">{activeLayerObj ? activeLayerObj.layerName : (activeLayer === 'All' ? `${title} Overview` : activeLayer)}</h4>
                                 <p className="text-xs text-gray-400 leading-relaxed line-clamp-3">
                                     {activeLayerObj 
                                        ? activeLayerObj.layerDescription 
                                        : (activeLayer === 'All' 
                                            ? (modelData.description || "Rotate and zoom to explore the complete structure.") 
                                            : "Isolating component for focused viewing.")}
                                 </p>
                             </div>
                         </div>
                    </div>

                </div>
            </motion.div>

            {/* Instruction Banner Overlay */}
            <div className="absolute top-24 left-1/2 -translate-x-1/2 pointer-events-none z-30">
                 <p className="text-cyan-200/50 font-mono text-xs tracking-widest bg-black/50 px-4 py-1.5 rounded-full border border-cyan-900/50 backdrop-blur-sm animate-pulse">
                     [ ROTATE to explore ] • [ ZOOM to lock targets ]
                 </p>
            </div>
            
        </div>
    );
}
