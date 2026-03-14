"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Stethoscope, Rocket, Wrench, Play, Box } from 'lucide-react';
import Link from 'next/link';
import { SmartSearch } from '@/components/ui/SmartSearch';
import { AIAssistant } from '@/components/ui/AIAssistant';
import { Button } from '@/components/ui/Button';

// Mock data structured by subject
const SUBJECTS = [
    {
        title: 'Science',
        icon: <BookOpen className="w-6 h-6 text-purple-400" />,
        color: 'from-purple-900/40 to-indigo-900/40',
        borderColor: 'border-purple-500/30',
        hoverBorderColor: 'hover:border-purple-400',
        modules: [
            { name: "Atom", desc: "Particle with a nucleus of protons and neutrons", img: "bg-purple-950/50", icon: "⚛️" },
            { name: "Molecule", desc: "Two or more atoms held by chemical bonds", img: "bg-indigo-950/50", icon: "🔗" },
            { name: "Periodic Table", desc: "Tabular display of chemical elements", img: "bg-violet-950/50", icon: "📊" },
        ]
    },
    {
        title: 'Biology',
        icon: <Stethoscope className="w-6 h-6 text-emerald-400" />,
        color: 'from-emerald-900/40 to-teal-900/40',
        borderColor: 'border-emerald-500/30',
        hoverBorderColor: 'hover:border-emerald-400',
        modules: [
            { name: "Human Heart", desc: "An organ that pumps blood throughout the body", img: "bg-emerald-950/50", icon: "❤️" },
            { name: "Human Brain", desc: "The central organ of the nervous system", img: "bg-teal-950/50", icon: "🧠" },
            { name: "DNA Structure", desc: "Double helix containing genetic instructions", img: "bg-green-950/50", icon: "🧬" },
        ]
    },
    {
        title: 'Astronomy',
        icon: <Rocket className="w-6 h-6 text-orange-400" />,
        color: 'from-orange-900/40 to-amber-900/40',
        borderColor: 'border-orange-500/30',
        hoverBorderColor: 'hover:border-orange-400',
        modules: [
            { name: "Solar System", desc: "Planetary bodies orbiting the Sun", img: "bg-orange-950/50", icon: "🌍" },
            { name: "Planet Earth", desc: "Third planet from the Sun harboring life", img: "bg-amber-950/50", icon: "🌎" },
            { name: "Black Hole", desc: "Region where gravity is so strong light cannot escape", img: "bg-yellow-950/50", icon: "🌌" },
        ]
    },
    {
        title: 'Engineering',
        icon: <Wrench className="w-6 h-6 text-cyan-400" />,
        color: 'from-cyan-900/40 to-blue-900/40',
        borderColor: 'border-cyan-500/30',
        hoverBorderColor: 'hover:border-cyan-400',
        modules: [
            { name: "Jet Engine", desc: "Reaction engine discharging a fast-moving jet", img: "bg-cyan-950/50", icon: "✈️" },
            { name: "Electric Motor", desc: "Converts electrical energy to mechanical", img: "bg-blue-950/50", icon: "⚡" },
            { name: "Wind Turbine", desc: "Converts wind kinetic energy into electricity", img: "bg-sky-950/50", icon: "🌬️" },
        ]
    }
];

// Animation variants
const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function DashboardHome() {
    return (
        <div className="min-h-screen pb-20">
            {/* Hero Section */}
            <div className="relative pt-20 pb-16 px-6 text-center z-10">
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-5xl md:text-6xl font-black font-outfit text-white mb-6 tracking-tight">
                        Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Neuro3D Learn</span>
                    </h1>
                    <p className="text-cyan-100/70 text-lg md:text-xl max-w-3xl mx-auto mb-12">
                        Immersive 3D interactive models and AI-guided narrated explanations. What do you want to learn today?
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <SmartSearch />
                </motion.div>
            </div>

            {/* Subjects Grid */}
            <div className="max-w-[1400px] mx-auto px-6 z-10 relative">
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="flex flex-col space-y-16"
                >
                    {SUBJECTS.map((subject) => (
                        <motion.div key={subject.title} variants={itemVariants} className="w-full">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="p-3 glass-panel rounded-xl border border-white/10">
                                    {subject.icon}
                                </div>
                                <h2 className="text-3xl font-bold text-white font-outfit tracking-wide">{subject.title}</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {subject.modules.map((mod) => (
                                    <Link key={mod.name} href={`/dashboard/module/${encodeURIComponent(mod.name)}`}>
                                        <motion.div 
                                            whileHover={{ y: -5, scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className={`glass-panel h-full rounded-2xl overflow-hidden border ${subject.borderColor} ${subject.hoverBorderColor} transition-all duration-300 group cursor-pointer flex flex-col`}
                                        >
                                            <div className={`h-48 ${mod.img} flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-500`}>
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                                                <span className="relative z-0 group-hover:rotate-12 transition-transform duration-500 drop-shadow-2xl">{mod.icon}</span>
                                                
                                                {/* Hover Overlay Buttons */}
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center space-x-4 backdrop-blur-sm">
                                                    <div className="bg-white/10 p-3 rounded-full border border-white/20 text-white hover:bg-white/20 hover:text-cyan-300 transition-colors">
                                                        <Box className="w-6 h-6" />
                                                    </div>
                                                    <div className="bg-white/10 p-3 rounded-full border border-white/20 text-white hover:bg-white/20 hover:text-purple-300 transition-colors">
                                                        <Play className="w-6 h-6 ml-1" />
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className={`p-6 bg-gradient-to-b ${subject.color} flex-1 flex flex-col`}>
                                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">{mod.name}</h3>
                                                <p className="text-white/60 text-sm flex-1 leading-relaxed">{mod.desc}</p>
                                                
                                                <div className="mt-5 flex items-center text-cyan-400 text-sm font-semibold group-hover:translate-x-2 transition-transform">
                                                    Open Module <span className="ml-2">→</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* Global Voice Assistant */}
            <AIAssistant />
        </div>
    );
}
