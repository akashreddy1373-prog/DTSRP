"use client";

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';
import { Atom, Globe, Brain, Rocket } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="relative min-h-[calc(100vh-80px)] overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-20 left-10 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 py-20 relative z-10 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white drop-shadow-lg tracking-tight" style={{ fontFamily: 'var(--font-outfit)' }}>
            Explore the Universe in <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 neon-text">3D</span>
          </h1>
          <p className="text-xl text-cyan-100 max-w-2xl mx-auto mb-10 leading-relaxed drop-shadow-md">
            Dive deep into human anatomy, engineering marvels, and cosmic structures through immersive interactive models, spatial video, and narrated explanations.
          </p>

          <div className="flex space-x-6 justify-center">
            <Link href="/signup">
              <Button size="lg" neon className="text-lg">Start Learning</Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-32 w-full"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          {[
            { icon: Brain, title: "Anatomy", desc: "Detailed biological models" },
            { icon: Rocket, title: "Aerospace", desc: "Spacecraft and physics" },
            { icon: Globe, title: "Cosmos", desc: "Planetary systems" },
            { icon: Atom, title: "Chemistry", desc: "Molecular structures" }
          ].map((feature, i) => (
            <Card key={i} className="flex flex-col items-center text-center hover:-translate-y-2 transition-transform duration-300 cursor-pointer">
              <feature.icon className="w-12 h-12 text-cyan-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>{feature.title}</h3>
              <p className="text-sm text-cyan-200">{feature.desc}</p>
            </Card>
          ))}
        </motion.div>
      </div>

      {/* Footer / Feedback */}
      <div className="absolute bottom-6 w-full text-center">
        <Button variant="ghost" size="sm" className="text-cyan-500 hover:text-cyan-300 text-xs tracking-wider uppercase">
          Submit Feedback
        </Button>
      </div>
    </div>
  );
}
