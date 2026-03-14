"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { isAuthenticated, login } = useAuthStore();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Since Next.js rendering, we check local storage fully on mount
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (!token || !storedUser) {
            // Not authenticated, redirect to login
            router.push('/login');
        } else {
            // If we have token but zustand state was wiped (e.g. reload), restore state
            if (!isAuthenticated) {
                try {
                    const user = JSON.parse(storedUser);
                    login(user);
                } catch (e) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    router.push('/login');
                }
            }
            setIsLoading(false);
        }
    }, [isAuthenticated, login, router]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
                <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin"></div>
            </div>
        );
    }

    return <>{children}</>;
}
