import React, { useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { formatPreloaderProgress } from '../lib/geometry';

interface LoadingScreenProps {
  onComplete: () => void;
}

const CIRCLE_RADIUS = 54;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [percent, setPercent] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const overlay = overlayRef.current;
    const center = centerRef.current;
    const ring = ringRef.current;
    const counter = counterRef.current;

    const progressState = { value: 0 };

    const tl = anime.timeline({
      easing: 'easeInOutCubic',
    });

    tl.add({
      targets: progressState,
      value: 100,
      duration: 1450,
      round: 1,
      update: () => {
        const val = progressState.value;
        setPercent(val);
        if (ring) {
          ring.style.strokeDashoffset = String(
            CIRCLE_CIRCUMFERENCE * (1 - val / 100),
          );
        }
      },
    });

    if (center) {
      tl.add(
        {
          targets: center,
          opacity: [1, 0],
          scale: [1, 0.9],
          duration: 280,
          easing: 'easeInQuad',
        },
        '+=50',
      );
    }

    if (counter) {
      tl.add(
        {
          targets: counter,
          opacity: [1, 0],
          translateY: [0, -14],
          duration: 260,
          easing: 'easeInQuad',
        },
        '-=240',
      );
    }

    if (overlay) {
      tl.add(
        {
          targets: overlay,
          translateY: ['0%', '-100%'],
          duration: 600,
          easing: 'easeInOutQuart',
          complete: () => {
            if (!completedRef.current) {
              completedRef.current = true;
              onComplete();
            }
          },
        },
        '-=140',
      );
    }

    return () => {
      anime.remove(progressState);
      if (center) anime.remove(center);
      if (counter) anime.remove(counter);
      if (overlay) anime.remove(overlay);
    };
  }, [onComplete]);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${percent} percent`}
      className="fixed inset-0 z-[100] bg-[#eaeae6] text-[#111110] flex flex-col justify-between p-6 sm:p-10 lg:p-12 drafting-grid overflow-hidden"
    >
      {/* Top edge signature */}
      <div className="flex items-center justify-between">
        <span className="font-display text-lg text-[#111110]">Jagadeeshwaran</span>
        <span className="text-[12px] text-[#55554f]">Portfolio</span>
      </div>

      {/* Single centered circular radial progress loader (no secondary bar) */}
      <div ref={centerRef} className="flex items-center justify-center">
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
          <svg
            viewBox="0 0 128 128"
            className="w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="64"
              cy="64"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="rgba(17,17,16,0.12)"
              strokeWidth="1.5"
            />
            <circle
              ref={ringRef}
              cx="64"
              cy="64"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="#ff3b1f"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={CIRCLE_CIRCUMFERENCE}
            />
          </svg>
          <span className="crosshair absolute text-[#111110]/55" />
        </div>
      </div>

      {/* Bottom-right large tabular percentage */}
      <div className="flex items-end justify-end">
        <div
          ref={counterRef}
          className="font-display text-[72px] sm:text-[116px] leading-[0.84] text-[#111110] tabular-nums select-none"
        >
          {formatPreloaderProgress(percent)}
          <span className="text-[#ff3b1f] text-[34px] sm:text-[52px] ml-1 align-top">
            %
          </span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
