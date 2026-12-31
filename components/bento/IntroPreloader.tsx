'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { formatPreloaderPercent } from '../../lib/bentoUtils';

interface IntroPreloaderProps {
  onSlideStart: () => void;
  onComplete: () => void;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Pure minimal preloader: displays ONLY the centered circular progress ring
 * and the bottom-right tabular percentage readout. Zero brand labels or text.
 */
export const IntroPreloader: React.FC<IntroPreloaderProps> = ({
  onSlideStart,
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const overlay = overlayRef.current;
    const ring = ringRef.current;
    if (!overlay || !ring) return;

    const progress = { value: 0 };

    const tl = gsap.timeline();
    tl.to(progress, {
      value: 100,
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: () => {
        const current = formatPreloaderPercent(progress.value);
        setPercent(current);
        const offset = CIRCUMFERENCE * (1 - progress.value / 100);
        ring.style.strokeDashoffset = `${offset}`;
      },
    })
      .to({}, { duration: 0.16 })
      .to(overlay, {
        yPercent: -100,
        duration: 0.72,
        ease: 'power4.inOut',
        onStart: () => onSlideStart(),
        onComplete: () => onComplete(),
      });

    return () => {
      tl.kill();
    };
  }, [onSlideStart, onComplete]);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${percent}%`}
      className="fixed inset-0 z-[90] bg-[#eaeae6] drafting-grid flex items-center justify-center overflow-hidden"
    >
      {/* Only the centered circular progress ring — nothing else */}
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="70"
          cy="70"
          r={RADIUS}
          fill="none"
          stroke="rgba(17,17,16,0.12)"
          strokeWidth="2.5"
        />
        <circle
          ref={ringRef}
          cx="70"
          cy="70"
          r={RADIUS}
          fill="none"
          stroke="#ff3b1f"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>

      {/* Bottom-right tabular percentage readout */}
      <div
        className="pointer-events-none select-none fixed bottom-6 right-6 md:bottom-10 md:right-12 flex items-baseline gap-1"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        <span
          className="font-display text-[#111110] leading-none"
          style={{ fontSize: 'clamp(3.25rem, 8.5vw, 6.5rem)' }}
        >
          {percent}
        </span>
        <span className="font-display text-[#ff3b1f] text-3xl md:text-5xl leading-none">
          %
        </span>
      </div>
    </div>
  );
};

export default IntroPreloader;
