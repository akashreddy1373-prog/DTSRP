import React from 'react';

interface AudioPlayerProps {
    audioUrl: string;
    title?: string;
}

export function AudioPlayer({ audioUrl, title }: AudioPlayerProps) {
    return (
        <div className="w-full flex flex-col items-center">
            {title && <h3 className="text-xl font-bold mb-4">{title}</h3>}
            <audio controls src={audioUrl} className="w-full max-w-md">
                Your browser does not support the audio element.
            </audio>
        </div>
    );
}
