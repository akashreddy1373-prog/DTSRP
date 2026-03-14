"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BrainCircuit, Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const login = useAuthStore((state) => state.login);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || 'Invalid login credentials');
                setIsLoading(false);
                return;
            }

            localStorage.setItem('user', JSON.stringify(data.user));
            if (data.token) {
                localStorage.setItem('token', data.token);
            } else {
                localStorage.setItem('token', 'valid-token-fallback');
            }

            login(data.user);
            router.push('/dashboard');
        } catch (error) {
            setErrorMsg('Network error. Is the server running?');
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
            <Card className="w-full max-w-md p-8 border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] rounded-2xl">
                <div className="flex flex-col items-center mb-8">
                    <BrainCircuit className="w-12 h-12 text-cyan-400 mb-4" />
                    <h2 className="text-3xl font-bold font-outfit text-white">Welcome Back</h2>
                    <p className="text-cyan-200 mt-2">Access your 3D learning portal</p>
                </div>

                {errorMsg && <div className="mb-6 text-red-400 bg-red-900/20 p-4 rounded-lg border border-red-500/30 text-sm text-center shadow-inner">{errorMsg}</div>}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-cyan-100">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black/40 border border-cyan-900/50 rounded-lg px-4 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all shadow-inner"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className="space-y-2 relative">
                        <label className="block text-sm font-medium text-cyan-100">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-black/40 border border-cyan-900/50 rounded-lg pl-4 pr-12 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all shadow-inner"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-500/70 hover:text-cyan-400 transition-colors p-1"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <Button type="submit" neon className="w-full py-3 h-12 text-lg rounded-lg mt-8 font-medium tracking-wide flex items-center justify-center transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]" disabled={isLoading || !email || !password}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Logging in...
                            </>
                        ) : 'Initialize Sequence'}
                    </Button>
                </form>

                <p className="text-center text-cyan-200 mt-8 text-sm">
                    Don't have an access key?{' '}
                    <Link href="/signup" className="text-cyan-400 hover:text-cyan-300 font-medium hover:underline transition-all">
                        Register Here
                    </Link>
                </p>
            </Card>
        </div>
    );
}
