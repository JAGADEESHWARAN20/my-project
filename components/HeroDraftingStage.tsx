import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import anime from 'animejs';
import { FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';
import { PROFILE, FEATURED_SYSTEM } from '../lib/portfolioData';
import { buildCubicBezierPath } from '../lib/geometry';
import { useSiteTransition } from './TransitionProvider';

const HERO_VB = { w: 1440, h: 900 };

export const HeroDraftingStage: React.FC = () => {
  const { navigateWithCurtain } = useSiteTransition();
  const stageRef = useRef<HTMLElement>(null);
  const sculptureWrapRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const pathARef = useRef<SVGPathElement>(null);
  const pathBRef = useRef<SVGPathElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  const [pointer, setPointer] = useState({ x: 720, y: 420 });
  const targetRef = useRef({ x: 720, y: 420 });
  const currentRef = useRef({ x: 720, y: 420 });
  const [sculptureError, setSculptureError] = useState(false);
  const [cutawayError, setCutawayError] = useState(false);

  // Immediately visible gallery-grade entrance + continuous ambient kinetic motion
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // Staggered masked reveal across X-pattern anchors
      gsap.from('[data-hero-x]', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      if (headlineRef.current) {
        gsap.from(headlineRef.current, {
          yPercent: 110,
          duration: 1.0,
          delay: 0.14,
          ease: 'power4.out',
          clearProps: 'transform',
        });
      }

      // Draw curved X-axis SVG paths into place
      [pathARef.current, pathBRef.current].forEach((pathEl, idx) => {
        if (!pathEl) return;
        const len = pathEl.getTotalLength();
        gsap.fromTo(
          pathEl,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.3,
            delay: 0.25 + idx * 0.18,
            ease: 'power3.inOut',
          },
        );
      });
    }, stage);

    // Subtle continuous orbital rotation on focal sculpture & counter-pulse on vermilion disc
    const discAnim = discRef.current
      ? anime({
          targets: discRef.current,
          rotate: [0, 360],
          duration: 64000,
          easing: 'linear',
          loop: true,
        })
      : null;

    const sculptureAnim = sculptureWrapRef.current
      ? anime({
          targets: sculptureWrapRef.current,
          rotate: [-2.5, 2.5],
          translateY: [-6, 6],
          duration: 5200,
          direction: 'alternate',
          easing: 'easeInOutSine',
          loop: true,
        })
      : null;

    return () => {
      ctx.revert();
      discAnim?.pause();
      sculptureAnim?.pause();
    };
  }, []);

  // Gentle smooth pointer interpolation bending the X-axis trajectories
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const stage = stageRef.current;

    const handleMove = (e: PointerEvent) => {
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetRef.current = {
        x: Math.max(120, Math.min(HERO_VB.w - 120, ((e.clientX - rect.left) / rect.width) * HERO_VB.w)),
        y: Math.max(120, Math.min(HERO_VB.h - 120, ((e.clientY - rect.top) / rect.height) * HERO_VB.h)),
      };
    };

    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      if (Math.abs(t.x - c.x) > 0.5 || Math.abs(t.y - c.y) > 0.5) {
        c.x += (t.x - c.x) * 0.08;
        c.y += (t.y - c.y) * 0.08;
        setPointer({ x: c.x, y: c.y });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const cx = 720 + (pointer.x - 720) * 0.06;
  const cy = 420 + (pointer.y - 420) * 0.06;

  // True X-pattern curved trajectories connecting diagonal corners through the kinetic centerpiece
  const pathTLtoBR = buildCubicBezierPath({ x: 140, y: 170 }, { x: cx, y: cy }, 0.22);
  const pathCenterToBR = buildCubicBezierPath({ x: cx, y: cy }, { x: 1300, y: 690 }, -0.18);
  const diagA = `${pathTLtoBR} ${pathCenterToBR.replace(/^M\s+[\d.]+\s+[\d.]+\s+/, '')}`;
  const pathBLtoTR = buildCubicBezierPath({ x: 180, y: 650 }, { x: cx, y: cy }, -0.2);
  const pathCenterToTR = buildCubicBezierPath({ x: cx, y: cy }, { x: 1260, y: 200 }, 0.2);
  const diagB = `${pathBLtoTR} ${pathCenterToTR.replace(/^M\s+[\d.]+\s+[\d.]+\s+/, '')}`;

  return (
    <section
      id="top"
      ref={stageRef}
      className="relative min-h-[100svh] w-full bg-[#eaeae6] text-[#111110] drafting-grid overflow-hidden flex flex-col justify-between pt-24 pb-6 px-6 md:px-12 lg:px-16"
    >
      {/* Dynamic X-pattern SVG paths drawing in and bending gently with cursor */}
      <svg
        viewBox={`0 0 ${HERO_VB.w} ${HERO_VB.h}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0"
      >
        <path
          ref={pathARef}
          d={diagA}
          fill="none"
          stroke="rgba(17,17,16,0.18)"
          strokeWidth="1.15"
        />
        <path
          ref={pathBRef}
          d={diagB}
          fill="none"
          stroke="#ff3b1f"
          strokeWidth="1.2"
          opacity="0.72"
        />
        <circle cx={cx} cy={cy} r="3.5" fill="#ff3b1f" />
      </svg>

      {/* Top row of X-pattern: Left identity anchor / Right current studio anchor */}
      <div className="relative z-20 w-full flex flex-col sm:flex-row sm:items-start justify-between gap-2 pt-2">
        <div data-hero-x className="text-[14px] text-[#111110] font-medium">
          {PROFILE.roleLine}
        </div>
        <div data-hero-x className="text-[14px] text-[#55554f]">
          {PROFILE.company}
        </div>
      </div>

      {/* Center focal stage: kinetic wireframe sculpture over rotating sliced vermilion disc */}
      <div className="relative my-auto py-8 lg:py-0 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        {/* Subtle left editorial lead */}
        <div
          data-hero-x
          className="relative z-20 lg:col-span-4 order-2 lg:order-1 flex flex-col items-start gap-6"
        >
          <p className="text-[19px] sm:text-[22px] lg:text-[24px] leading-[1.34] tracking-[-0.015em] text-[#111110] max-w-[28ch]">
            {PROFILE.thesis}
          </p>

          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              navigateWithCurtain('#work', 'Selected Work');
            }}
            className="group inline-flex items-center gap-3 rounded-sm bg-[#111110] text-[#eaeae6] px-6 py-3 text-[13px] font-medium hover:bg-[#ff3b1f] transition-colors duration-200 whitespace-nowrap"
          >
            <span>Explore Work</span>
            <FiArrowDownRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </a>
        </div>

        {/* Dominant centered kinetic sculptural centerpiece (no stacking context blocking multiply) */}
        <div className="lg:col-span-4 order-1 lg:order-2 flex items-center justify-center">
          <div className="relative w-[280px] sm:w-[340px] lg:w-[420px] aspect-[3/4] flex items-center justify-center">
            <div
              ref={discRef}
              aria-hidden="true"
              className="absolute w-[64%] aspect-square rounded-full bg-[#ff3b1f] opacity-[0.94] will-change-transform"
              style={{
                clipPath:
                  'polygon(0 0, 52% 0, 52% 48%, 100% 48%, 100% 100%, 48% 100%, 48% 52%, 0 52%)',
              }}
            />
            <div
              ref={sculptureWrapRef}
              className="relative z-10 w-full h-full mix-blend-multiply will-change-transform"
            >
              {!sculptureError ? (
                <img
                  src="/images/hero-kinetic-sculpture.webp"
                  alt="Abstract brushed-aluminum and wireframe kinetic sculpture"
                  referrerPolicy="no-referrer"
                  onError={() => setSculptureError(true)}
                  className="w-full h-full object-contain select-none pointer-events-none"
                  style={{
                    filter: 'contrast(1.26) brightness(1.15) grayscale(0.32)',
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-56 h-56 rounded-full border border-[#111110]/35" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right diagonal anchor: clean 2-line inverted obsidian showcase link */}
        <div
          data-hero-x
          className="relative z-20 lg:col-span-4 order-3 flex justify-start lg:justify-end"
        >
          <a
            href="#system"
            onClick={(e) => {
              e.preventDefault();
              navigateWithCurtain('#system', FEATURED_SYSTEM.title);
            }}
            className="group cutaway-panel w-full max-w-[290px] rounded-2xl overflow-hidden block hover:-translate-y-1 transition-transform duration-200"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141413]">
              {!cutawayError ? (
                <img
                  src="/images/hero-cutaway-dark.webp"
                  alt="Minimal white wireframe schematic on matte obsidian surface"
                  referrerPolicy="no-referrer"
                  onError={() => setCutawayError(true)}
                  className="w-full h-full object-cover mix-blend-screen opacity-90 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full drafting-grid opacity-30" />
              )}
              <span className="absolute top-3 right-3 w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-[#eaeae6] group-hover:bg-[#ff3b1f] group-hover:border-[#ff3b1f] transition-colors">
                <FiArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="px-5 py-4 flex items-baseline justify-between gap-3">
              <span className="font-display text-[22px] text-[#eaeae6] leading-none">
                {FEATURED_SYSTEM.title}
              </span>
              <span className="text-[12px] text-[#eaeae6]/60 whitespace-nowrap">
                UI Library
              </span>
            </div>
          </a>
        </div>
      </div>

      {/* Bottom full-width masked monumental title */}
      <div className="relative z-20 w-full border-t border-[#111110]/14 pt-3 sm:pt-4 overflow-hidden">
        <div className="overflow-hidden pb-1">
          <h1
            ref={headlineRef}
            className="font-display text-[#111110] leading-[1.04] pb-2 tracking-[0.01em] select-none whitespace-nowrap"
            style={{ fontSize: 'clamp(3.2rem, 11.8vw, 11.5rem)' }}
          >
            {PROFILE.wordmark}
          </h1>
        </div>
      </div>
    </section>
  );
};

export default HeroDraftingStage;
