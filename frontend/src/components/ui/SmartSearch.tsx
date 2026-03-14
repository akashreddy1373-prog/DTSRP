import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface Suggestion {
    objectName: string;
    category: string;
    description: string;
}

export function SmartSearch() {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Click outside handler
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search
    useEffect(() => {
        if (!query.trim()) {
            setSuggestions([]);
            setIsOpen(false);
            return;
        }

        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`http://127.0.0.1:5000/api/models/search?q=${encodeURIComponent(query)}`);
                if (res.ok) {
                    const data = await res.json();
                    setSuggestions(data);
                    setIsOpen(true);
                }
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setIsLoading(false);
            }
        }, 250);

        return () => clearTimeout(timer);
    }, [query]);

    return (
        <div ref={wrapperRef} className="relative w-full max-w-2xl mx-auto z-50">
            <div className={`relative flex items-center w-full transition-all duration-300 ${isOpen ? 'ring-2 ring-cyan-500/50 rounded-t-2xl' : 'hover:ring-1 hover:ring-cyan-500/30 rounded-2xl'} bg-black/40 backdrop-blur-md border border-white/10 overflow-hidden`}>
                <div className="pl-4 text-cyan-400">
                    <Search className="w-5 h-5" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.trim() && setIsOpen(true)}
                    placeholder="Search for Atom, Solar System, Jet Engine..."
                    className="w-full bg-transparent text-white placeholder-gray-500 px-4 py-4 outline-none font-outfit focus:ring-0 text-lg"
                    autoComplete="off"
                />
                <div className="pr-4 h-full flex items-center">
                    {isLoading && <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />}
                </div>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 right-0 bg-black/80 backdrop-blur-xl border border-t-0 border-white/10 rounded-b-2xl shadow-2xl shadow-cyan-900/20 overflow-hidden"
                    >
                        {suggestions.length > 0 ? (
                            <ul className="py-2">
                                {suggestions.map((item, index) => (
                                    <li key={index}>
                                        <Link 
                                            href={`/dashboard/module/${encodeURIComponent(item.objectName)}`}
                                            className="px-4 py-3 hover:bg-white/5 flex flex-col transition-colors group cursor-pointer border-b border-white/5 last:border-0"
                                            onClick={() => { setIsOpen(false); setQuery(''); }}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-white font-medium text-lg group-hover:text-cyan-300 transition-colors">
                                                    {item.objectName}
                                                </span>
                                                <span className="text-xs px-2 py-0.5 rounded-full border border-cyan-800 bg-cyan-950/50 text-cyan-400 font-mono">
                                                    {item.category}
                                                </span>
                                            </div>
                                            <span className="text-gray-400 text-sm mt-1 line-clamp-1 group-hover:text-gray-300">
                                                {item.description}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-6 text-center">
                                <p className="text-gray-400 text-lg">Object not found</p>
                                <p className="text-cyan-500/70 text-sm mt-1">Try another keyword like "Heart" or "Atom"</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
