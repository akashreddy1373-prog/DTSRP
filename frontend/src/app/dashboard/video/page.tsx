"use client";

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { Button } from '@/components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { VideoPlayer } from '@/components/media/VideoPlayer';
import { Card } from '@/components/ui/Card';

function VideoExplanationContent() {
    const searchParams = useSearchParams();
    const objectQuery = searchParams.get('search') || 'Atom';
    const [videoUrl, setVideoUrl] = useState('');
    const [title, setTitle] = useState(objectQuery);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [layers, setLayers] = useState<any[]>([]);

    useEffect(() => {
        setLoading(true);
        fetch(`http://127.0.0.1:5000/api/models/${encodeURIComponent(objectQuery)}`)
            .then(res => {
                if (!res.ok) throw new Error("Object not found");
                return res.json();
            })
            .then(json => {
                const data = json.data || json;
                if (data.status === 'pending') throw new Error("Learning module is being prepared.");
                const url = data.videoExplanationUrl || data.videoURL;
                if (url) {
                    setVideoUrl(url);
                    setTitle(data.name || data.objectName);
                    setLayers(data.layers || []);
                } else {
                    setError('Video not found for this object.');
                }
            })
            .catch(err => {
                setError('Failed to load video for this topic.');
            })
            .finally(() => setLoading(false));
    }, [objectQuery]);

    return (
        <div className="max-w-7xl mx-auto px-6 py-8 h-[calc(100vh-80px)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <Link href={`/dashboard?search=${encodeURIComponent(objectQuery)}`}>
                        <Button variant="ghost" size="sm" className="mb-2">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold font-outfit text-white">Spatial Video Lesson: <span className="text-purple-400 capitalize">{title}</span></h1>
                </div>
            </div>

            <div className="flex-1 flex flex-col relative w-full h-full min-h-[500px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-full bg-black/40 rounded-xl border border-purple-500/20">
                        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <div className="text-purple-400">Loading video structure...</div>
                    </div>
                ) : error ? (
                    <div className="text-red-400 flex flex-col items-center justify-center h-full bg-red-950/20 border border-red-900 rounded-xl">
                        <h3 className="font-bold text-lg mb-2">Error</h3>
                        <p>{error}</p>
                    </div>
                ) : (
                    <VideoPlayer videoUrl={videoUrl} title={title} />
                )}
            </div>

            {/* Chapter Markers using layers from DB */}
            {layers.length > 0 && (
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {layers.map((layer, i) => (
                        <Card key={i} className="py-4 px-5 flex items-center justify-between cursor-pointer hover:border-purple-500 transition-colors bg-black/40 group">
                            <span className="text-sm font-bold text-cyan-100 group-hover:text-purple-300 transition-colors">{layer.layerName}</span>
                            <span className="text-xs text-purple-500 font-mono bg-purple-900/30 px-2 py-1 rounded">{(i + 1) * 2}:00</span>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function VideoExplanationPage() {
    return (
        <Suspense fallback={<div className="text-purple-400 text-center py-20">Loading Video...</div>}>
            <VideoExplanationContent />
        </Suspense>
    );
}
