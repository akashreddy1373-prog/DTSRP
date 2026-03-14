"use client";

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ModelViewer } from '@/components/3d/ModelViewer';
import { ArrowLeft, Layers, Info } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function ModeExplorationContent() {
    const searchParams = useSearchParams();
    const objectQuery = searchParams.get('search') || 'Atom';
    const isSpecialAtom = objectQuery.toLowerCase() === 'atom';

    const [objectData, setObjectData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeLayer, setActiveLayer] = useState('');
    const [layers, setLayers] = useState<any[]>([]);

    useEffect(() => {
        setLoading(true);
        fetch(`http://127.0.0.1:5000/api/models/${encodeURIComponent(objectQuery)}`)
            .then(res => {
                if (!res.ok) throw new Error("Object not found.");
                return res.json();
            })
            .then(json => {
                const data = json.data || json;
                if (data.status === 'pending') throw new Error("Learning module is being prepared.");
                setObjectData(data);
                const fetchedLayers = data.layers || [];
                setLayers(fetchedLayers);
                if (fetchedLayers.length > 0) {
                    setActiveLayer(fetchedLayers[0].layerName);
                } else {
                    setActiveLayer('Overall Structure');
                }
            })
            .catch(err => {
                setError(err.message);
                // Fallback for special atom if backend fails
                if (isSpecialAtom) {
                    const fallbackLayers = [
                        { layerName: 'All', layerDescription: 'Complete atomic structure showing the nucleus and all electron shells in precise orbit.' },
                        { layerName: 'Nucleus', layerDescription: 'The dense, massive center of the atom containing positively charged protons and neutral neutrons.' },
                        { layerName: 'Electron Shells', layerDescription: 'Defined energy levels or orbits where electrons are most likely to be found.' }
                    ];
                    setLayers(fallbackLayers);
                    setActiveLayer('All');
                }
            })
            .finally(() => setLoading(false));
    }, [objectQuery, isSpecialAtom]);

    const activeLayerData = layers.find(l => l.layerName === activeLayer);
    const layerDescription = activeLayerData?.layerDescription || objectData?.description || "Detailed analysis indicates stable operation within normal parameters. Activate deep-scan to reveal further mechanisms.";
    const modelUrlToPass = objectData?.model3DUrl || objectData?.modelURL || objectQuery;
    const title = objectData?.name || objectData?.objectName || objectQuery;

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col md:flex-row overflow-hidden bg-black/50">

            {/* 3D Viewer Area (Left, Flexible) */}
            <div className="flex-1 relative">
                <div className="absolute top-6 left-6 z-10">
                    <Link href={`/dashboard?search=${encodeURIComponent(objectQuery)}`}>
                        <Button variant="ghost" size="sm" className="bg-black/50 backdrop-blur-md border border-cyan-900/50">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </div>

                {loading ? (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <div className="text-cyan-400">Initializing Mesh Data...</div>
                    </div>
                ) : (
                    <ModelViewer modelUrl={modelUrlToPass} activeLayer={activeLayer} />
                )}

                {/* Render overlay HUD */}
                <div className="absolute bottom-6 left-6 z-10 pointer-events-none">
                    <p className="font-mono text-cyan-500/50 text-xs tracking-widest uppercase">WebGL Render Pipeline Active</p>
                    <p className="font-mono text-cyan-500/50 text-xs tracking-widest">FPS: 60 | Tris: 24.5k</p>
                </div>
            </div>

            {/* Sidebar Controls (Right, Fixed) */}
            <div className="w-full md:w-[400px] border-l border-cyan-500/20 bg-black/60 backdrop-blur-xl p-6 overflow-y-auto">
                <h2 className="text-3xl font-bold font-outfit text-white mb-2 tracking-wide capitalize">{title}</h2>
                <p className="text-sm text-cyan-200 mb-8 border-b border-cyan-500/20 pb-4">Interactive anatomical exploration module.</p>

                <Card className="mb-6 border-cyan-500/30 bg-black/40">
                    <h3 className="text-lg font-bold text-white flex items-center mb-4">
                        <Layers className="w-4 h-4 mr-2 text-cyan-400" />
                        Structural Layers
                    </h3>
                    <div className="space-y-2">
                        {layers.length > 0 ? layers.map((layer) => (
                            <button
                                key={layer.layerName}
                                onClick={() => setActiveLayer(layer.layerName)}
                                className={`w-full text-left px-4 py-3 rounded transition-all font-mono text-sm tracking-wide ${activeLayer === layer.layerName ? 'bg-cyan-900/50 text-cyan-300 border border-cyan-500/50 neon-border shadow-lg' : 'text-cyan-600 hover:bg-cyan-900/20 hover:text-cyan-400 border border-transparent'}`}
                            >
                                <span className="inline-block w-4 mr-2">{activeLayer === layer.layerName ? '▶' : ''}</span>
                                {layer.layerName}
                            </button>
                        )) : (
                            <div className="text-cyan-600 font-mono text-sm px-4">No specific layers defined.</div>
                        )}
                    </div>
                </Card>

                <Card className="border-purple-500/30 bg-black/40 h-64 overflow-y-auto">
                    <h3 className="text-lg font-bold text-white flex items-center mb-4 sticky top-0 bg-black/40 backdrop-blur py-1 z-10">
                        <Info className="w-4 h-4 mr-2 text-purple-400" />
                        Layer Abstract
                    </h3>
                    <h4 className="text-purple-300 font-bold mb-2 uppercase tracking-widest text-sm">{activeLayer}</h4>
                    <p className="text-sm text-cyan-100 leading-relaxed font-sans text-justify">
                        {layerDescription}
                    </p>
                </Card>

                <div className="mt-8">
                    <Link href={`/dashboard/audio?search=${encodeURIComponent(objectQuery)}`} className="w-full block">
                        <Button variant="secondary" neon className="w-full text-sm">Initiate Audio Guide</Button>
                    </Link>
                </div>
            </div>

        </div>
    );
}

export default function ModeExplorationPage() {
    return (
        <Suspense fallback={<div className="text-cyan-400 text-center py-20">Loading Explorer...</div>}>
            <ModeExplorationContent />
        </Suspense>
    );
}
