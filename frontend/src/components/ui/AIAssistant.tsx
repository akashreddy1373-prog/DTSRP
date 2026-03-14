"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, MessageSquare, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export function AIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [response, setResponse] = useState('Hi! I am your Neuro3D AI Assistant. Ask me to explain a concept!');
    const [isSpeaking, setIsSpeaking] = useState(false);
    
    const recognitionRef = useRef<any>(null);
    const router = useRouter();

    useEffect(() => {
        if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            const SpeechRecognitionConstructor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognitionConstructor();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = async (event: any) => {
                const text = event.results[0][0].transcript;
                setTranscript(text);
                setIsListening(false);
                handleAIResponse(text);
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error("Speech recognition error:", event.error);
                setIsListening(false);
                setResponse("Sorry, I didn't catch that. Could you try again?");
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const toggleListen = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            setTranscript('');
            setResponse('Listening...');
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const handleAIResponse = async (text: string) => {
        const lowerText = text.toLowerCase();
        
        try {
            // Very simple semantic matching for demonstration
            let targetObject = "";
            if (lowerText.includes("atom")) targetObject = "Atom";
            else if (lowerText.includes("heart")) targetObject = "Human Heart";
            else if (lowerText.includes("brain")) targetObject = "Human Brain";
            else if (lowerText.includes("dna")) targetObject = "DNA Structure";
            else if (lowerText.includes("solar system") || lowerText.includes("planets")) targetObject = "Solar System";
            else if (lowerText.includes("earth")) targetObject = "Planet Earth";
            else if (lowerText.includes("black hole")) targetObject = "Black Hole";
            else if (lowerText.includes("jet engine")) targetObject = "Jet Engine";
            else if (lowerText.includes("motor")) targetObject = "Electric Motor";
            else if (lowerText.includes("turbine")) targetObject = "Wind Turbine";
            else if (lowerText.includes("periodic table")) targetObject = "Periodic Table";
            else if (lowerText.includes("molecule")) targetObject = "Molecule";

            if (targetObject) {
                const speechText = `Let me show you the interactive model for the ${targetObject}.`;
                setResponse(speechText);
                speak(speechText);
                
                // Route directly
                setTimeout(() => {
                    router.push(`/dashboard/module/${encodeURIComponent(targetObject)}`);
                }, 2000);
            } else {
                const speechText = "I'm not sure about that concept yet. Try asking me about the Atom, the Human Heart, or a Jet Engine.";
                setResponse(speechText);
                speak(speechText);
            }
        } catch (error) {
            setResponse("I encountered an error looking that up.");
        }
    };

    const speak = (text: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="mb-4 w-80 glass-panel rounded-2xl overflow-hidden shadow-2xl shadow-cyan-900/20"
                    >
                        <div className="bg-gradient-to-r from-cyan-950 to-purple-950 p-4 flex justify-between items-center border-b border-white/10">
                            <h3 className="text-white font-bold flex items-center">
                                <MessageSquare className="w-4 h-4 mr-2 text-cyan-400" />
                                Neuro3D Assistant
                            </h3>
                            <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-5">
                            <div className="min-h-[80px] mb-4">
                                {transcript && (
                                    <div className="flex justify-end mb-3">
                                        <div className="bg-white/10 text-white/90 text-sm px-3 py-2 rounded-2xl rounded-tr-sm max-w-[85%] inline-block">
                                            "{transcript}"
                                        </div>
                                    </div>
                                )}
                                <div className="flex justify-start">
                                    <div className={`text-sm px-3 py-2 rounded-2xl rounded-tl-sm max-w-[85%] inline-block ${isSpeaking ? 'bg-cyan-900/50 text-cyan-100 border border-cyan-500/30' : 'bg-white/5 text-gray-300'}`}>
                                        {response}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex justify-center mt-2">
                                <button
                                    onClick={toggleListen}
                                    className={`relative flex items-center justify-center w-14 h-14 rounded-full transition-all duration-300 ${
                                        isListening 
                                        ? 'bg-red-500/20 border border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
                                        : 'bg-cyan-600 hover:bg-cyan-500 shadow-[0_0_20px_rgba(8,145,178,0.4)]'
                                    }`}
                                >
                                    {isListening ? (
                                        <>
                                            <div className="absolute inset-0 rounded-full border-2 border-red-500 animate-ping opacity-20" />
                                            <div className="flex space-x-1">
                                                <div className="w-1.5 h-4 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <div className="w-1.5 h-6 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                <div className="w-1.5 h-4 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                            </div>
                                        </>
                                    ) : (
                                        <Mic className="w-6 h-6 text-white" />
                                    )}
                                </button>
                            </div>
                            <p className="text-center text-xs text-white/40 mt-3 font-mono uppercase tracking-widest">
                                {isListening ? 'Listening...' : 'Tap to speak'}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 rounded-full bg-cyan-600 text-white flex items-center justify-center shadow-[0_0_20px_rgba(8,145,178,0.5)] border border-cyan-400/30"
                >
                    <MessageSquare className="w-6 h-6" />
                </motion.button>
            )}
        </div>
    );
}
