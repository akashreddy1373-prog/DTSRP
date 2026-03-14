"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BrainCircuit, Eye, EyeOff, Loader2, Check, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errorMsg, setErrorMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    // Password strength logic
    const hasMinLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[\W_]/.test(password);

    const isPasswordStrong = hasMinLength && hasUppercase && hasNumber && hasSpecial;
    const doPasswordsMatch = password && confirmPassword && (password === confirmPassword);

    const isFormValid = name && email && isPasswordStrong && doPasswordsMatch;

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (!isPasswordStrong) {
            setErrorMsg('Please ensure your password meets all strength requirements.');
            return;
        }
        if (!doPasswordsMatch) {
            setErrorMsg('Passwords do not match.');
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || 'Signup failed. Account may already exist.');
                setIsLoading(false);
                return;
            }

            // Success redirect
            router.push('/login');
        } catch (error) {
            setErrorMsg('Network error. Is the server running?');
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
            <Card className="w-full max-w-md p-8 border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.15)] rounded-2xl">
                <div className="flex flex-col items-center mb-8">
                    <BrainCircuit className="w-12 h-12 text-purple-400 mb-4" />
                    <h2 className="text-3xl font-bold font-outfit text-white">Join the Future</h2>
                    <p className="text-purple-200 mt-2">Create your Neuro3D profile</p>
                </div>

                {errorMsg && <div className="mb-6 text-red-400 bg-red-900/20 p-4 rounded-lg border border-red-500/30 text-sm text-center shadow-inner">{errorMsg}</div>}

                <form onSubmit={handleSignup} className="space-y-5">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-cyan-100">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-black/40 border border-cyan-900/50 rounded-lg px-4 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all shadow-inner"
                            placeholder="John Doe"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-cyan-100">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black/40 border border-cyan-900/50 rounded-lg px-4 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all shadow-inner"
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
                                className="w-full bg-black/40 border border-cyan-900/50 rounded-lg pl-4 pr-12 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all shadow-inner"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-500/70 hover:text-cyan-400 transition-colors p-1"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Password Strength Indicators */}
                    {password.length > 0 && (
                        <div className="text-xs space-y-1.5 p-3 rounded-lg bg-black/30 border border-purple-900/30">
                            <div className={`flex items-center gap-2 ${hasMinLength ? 'text-green-400' : 'text-cyan-600'}`}>
                                {hasMinLength ? <Check size={14} /> : <X size={14} />} <span>Minimum 8 characters</span>
                            </div>
                            <div className={`flex items-center gap-2 ${hasUppercase ? 'text-green-400' : 'text-cyan-600'}`}>
                                {hasUppercase ? <Check size={14} /> : <X size={14} />} <span>Contains uppercase letter</span>
                            </div>
                            <div className={`flex items-center gap-2 ${hasNumber ? 'text-green-400' : 'text-cyan-600'}`}>
                                {hasNumber ? <Check size={14} /> : <X size={14} />} <span>Contains number</span>
                            </div>
                            <div className={`flex items-center gap-2 ${hasSpecial ? 'text-green-400' : 'text-cyan-600'}`}>
                                {hasSpecial ? <Check size={14} /> : <X size={14} />} <span>Contains special character</span>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 relative">
                        <label className="block text-sm font-medium text-cyan-100">Confirm Password</label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={`w-full bg-black/40 border ${(confirmPassword && !doPasswordsMatch) ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/50' : 'border-cyan-900/50 focus:border-purple-500 focus:ring-purple-500/50'} rounded-lg pl-4 pr-12 py-3 text-white placeholder-cyan-800/50 focus:outline-none focus:ring-2 transition-all shadow-inner`}
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-500/70 hover:text-cyan-400 transition-colors p-1"
                            >
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {confirmPassword && !doPasswordsMatch && (
                            <p className="text-red-400 text-xs mt-1 absolute -bottom-5">Passwords do not match</p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        variant="secondary"
                        neon
                        className={`w-full py-3 h-12 text-lg rounded-lg mt-8 font-medium tracking-wide flex items-center justify-center transition-all ${isFormValid ? 'hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]' : 'opacity-70 cursor-not-allowed'}`}
                        disabled={isLoading || !isFormValid}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Signing up...
                            </>
                        ) : 'Create Access Key'}
                    </Button>
                </form>

                <p className="text-center text-cyan-200 mt-8 text-sm">
                    Already a member?{' '}
                    <Link href="/login" className="text-purple-400 hover:text-purple-300 font-medium hover:underline transition-all">
                        Login Here
                    </Link>
                </p>
            </Card>
        </div>
    );
}
