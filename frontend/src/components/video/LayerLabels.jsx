'use client';

import React, { useEffect, useRef } from 'react';
import { Html } from '@react-three/drei';
import gsap from 'gsap';

export default function LayerLabels({ labels = [], visibleIndex = -1 }) {
  const containerRefs = useRef([]);

  useEffect(() => {
    // Animate labels in/out based on the visibleIndex
    labels.forEach((_, i) => {
      const el = containerRefs.current[i];
      if (el) {
        if (i === visibleIndex) {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', visibility: 'visible' });
        } else {
          gsap.to(el, { opacity: 0, y: 10, duration: 0.3, onComplete: () => {
              gsap.set(el, { visibility: 'hidden' });
          } });
        }
      }
    });
  }, [visibleIndex, labels]);

  return (
    <>
      {labels.map((label, idx) => (
        <Html 
            key={idx} 
            position={label.position || [0, 0, 0]}
            center
            distanceFactor={10}
            zIndexRange={[100, 0]}
        >
          <div
            ref={el => containerRefs.current[idx] = el}
            style={{ opacity: 0, visibility: 'hidden', transform: 'translateY(10px)' }}
            className="pointer-events-none whitespace-nowrap bg-black/80 backdrop-blur-md rounded-2xl px-6 py-4 shadow-xl border border-white/20 select-none"
          >
            <h3 className="text-2xl font-bold tracking-tight text-white mb-1">
              {label.title}
            </h3>
            <div className="h-0.5 w-12 bg-blue-500 rounded-full mb-3" />
            <p className="text-md text-gray-300 max-w-xs whitespace-normal leading-relaxed">
              {label.description}
            </p>
          </div>
        </Html>
      ))}
    </>
  );
}
