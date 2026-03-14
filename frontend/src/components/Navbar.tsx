"use client";

import Link from 'next/link';
import { Button } from './ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { BrainCircuit, LogOut, Search } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/dashboard?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <nav className="fixed top-0 w-full z-50 glass-card border-b border-cyan-500/20 px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <Link href="/" className="flex items-center space-x-2 group">
                    <BrainCircuit className="w-8 h-8 text-cyan-400 group-hover:neon-text transition-all" />
                    <span className="text-xl font-bold tracking-wider text-white">Neuro3D Learn</span>
                </Link>

                {isAuthenticated ? (
                    <div className="flex items-center space-x-6 w-full max-w-md mx-6">
                        <form onSubmit={handleSearch} className="relative w-full">
                            <input
                                type="text"
                                placeholder="Enter the model you want to learn"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/40 border border-cyan-900/50 rounded-full px-4 py-2 pl-10 text-cyan-100 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder-cyan-800"
                            />
                            <Search className="absolute left-3 top-2.5 w-5 h-5 text-cyan-600" />
                        </form>

                        <div className="flex items-center space-x-4 shrink-0">
                            <span className="text-cyan-200 text-sm hidden md:block">Hi, {user?.name || 'Explorer'}</span>
                            <Button variant="ghost" size="sm" onClick={logout}>
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex space-x-4">
                        <Link href="/login">
                            <Button variant="ghost">Log In</Button>
                        </Link>
                        <Link href="/signup">
                            <Button variant="outline" neon>Sign Up</Button>
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
};
