"use client";

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { Button } from '@/components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AudioPlayer } from '@/components/media/AudioPlayer';

function AudioExplanationContent() {
    const searchParams = useSearchParams();
    const objectQuery = searchParams.get('search') || 'Atom';
    const [audioUrl, setAudioUrl] = useState('');
    const [title, setTitle] = useState(objectQuery);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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
                const url = data.audioExplanationUrl || data.audioURL;
                if (url) {
                    setAudioUrl(url);
                    setTitle(data.name || data.objectName);
                } else {
                    setError('Audio not found for this object.');
                }
            })
            .catch(err => {
                setError('Failed to load audio for this topic.');
            })
            .finally(() => setLoading(false));
    }, [objectQuery]);

    return (
        <div className="max-w-4xl mx-auto px-6 py-8 h-[calc(100vh-80px)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <Link href={`/dashboard?search=${encodeURIComponent(objectQuery)}`}>
                        <Button variant="ghost" size="sm" className="mb-2">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold font-outfit text-white">Audio Lesson: <span className="text-emerald-400 capitalize">{title}</span></h1>
                </div>
            </div>

            <div className="flex-1 w-full bg-black/40 rounded-xl flex items-center justify-center p-8">
                {loading ? (
                    <div className="flex flex-col items-center">
                        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <div className="text-emerald-400">Loading audio data...</div>
                    </div>
                ) : error ? (
                    <div className="text-red-400 flex flex-col items-center p-6 bg-red-950/20 border border-red-900 rounded-lg">
                        <h3 className="font-bold text-lg mb-2">Error</h3>
                        <p>{error}</p>
                    </div>
                ) : (
                    <AudioPlayer audioUrl={audioUrl} title={title} />
                )}
            </div>
        </div>
    );
}

export default function AudioExplanationPage() {
    return (
        <Suspense fallback={<div className="text-emerald-400 text-center py-20">Loading Audio...</div>}>
            <AudioExplanationContent />
        </Suspense>
    );
}
