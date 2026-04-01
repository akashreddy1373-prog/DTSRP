import React from 'react';
import VideoExplanationPage from '@/components/video/VideoExplanationPage';

// Simulated backend fetch function for this page
async function getObjectData(name) {
    try {
        const res = await fetch(`http://localhost:5000/api/objects/${name}`, { cache: 'no-store' });
        if (!res.ok) {
            return { objectName: name, videoURL: null };
        }
        return await res.json();
    } catch (e) {
        return { objectName: name, videoURL: null };
    }
}

export default async function Page({ params }) {
    // Await params as required by newer NextJS
    const { name } = await params;
    
    const objectData = await getObjectData(name);

    return (
        <main className="bg-black min-h-screen text-white">
            <VideoExplanationPage modelName={objectData.objectName || name} initialData={objectData} />
        </main>
    );
}
