import React, { useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { formatPreloaderProgress } from '../lib/geometry';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [percent, setPercent] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const overlay = overlayRef.current;
    const center = centerRef.current;
    const bar = barRef.current;
    const counter = counterRef.current;

    const progressState = { value: 0 };

    const tl = anime.timeline({
      easing: 'easeInOutCubic',
    });

    tl.add({
      targets: progressState,
      value: 100,
      duration: 1550,
      round: 1,
      update: () => {
        setPercent(progressState.value);
        if (bar) {
          bar.style.transform = `scaleX(${progressState.value / 100})`;
        }
      },
    });

    if (center) {
      tl.add(
        {
          targets: center,
          opacity: [1, 0],
          scale: [1, 0.92],
          duration: 300,
          easing: 'easeInQuad',
        },
        '+=60',
      );
    }

    if (counter) {
      tl.add(
        {
          targets: counter,
          opacity: [1, 0],
          translateY: [0, -16],
          duration: 280,
          easing: 'easeInQuad',
        },
        '-=260',
      );
    }

    if (overlay) {
      tl.add(
        {
          targets: overlay,
          translateY: ['0%', '-100%'],
          duration: 620,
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
      className="fixed inset-0 z-[100] bg-[#eaeae6] text-[#111110] flex flex-col justify-between p-6 sm:p-10 drafting-grid overflow-hidden"
    >
      {/* Top corner drafting registration marks */}
      <div className="flex items-center justify-between">
        <span className="crosshair text-[#111110]/60" />
        <span className="font-coord text-[11px] uppercase tracking-[0.2em] text-[#55554f]">
          Jagadeeshwaran
        </span>
        <span className="crosshair text-[#111110]/60" />
      </div>

      {/* Centered precision geometric aperture */}
      <div
        ref={centerRef}
        className="flex flex-col items-center justify-center gap-6"
      >
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#111110]/15" />
          <div className="absolute inset-0 rounded-full border-t-2 border-r border-[#ff3b1f] animate-orbit-reverse" />
          <div className="absolute inset-3.5 rounded-full border border-dashed border-[#111110]/25 animate-orbit-slow" />
          <span className="crosshair text-[#111110]" />
        </div>

        <div className="w-44 h-[2px] bg-[#111110]/12 overflow-hidden">
          <div
            ref={barRef}
            className="h-full w-full bg-[#ff3b1f] origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Bottom bar with large tabular percentage anchored bottom-right */}
      <div className="flex items-end justify-between gap-4">
        <span className="font-coord text-[11px] text-[#55554f]">
          01 / Portfolio Index
        </span>
        <div
          ref={counterRef}
          className="font-display text-[68px] sm:text-[108px] leading-[0.85] text-[#111110] tabular-nums select-none"
        >
          {formatPreloaderProgress(percent)}
          <span className="text-[#ff3b1f] text-[32px] sm:text-[48px] ml-1 align-top">
            %
          </span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
