import React, { useEffect, useRef, useState } from 'react';
import { FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';
import gsap from 'gsap';
import { PROFILE, FEATURED_SYSTEM } from '../lib/portfolioData';
import { buildCubicBezierPath, formatCoord } from '../lib/geometry';
import { useSiteTransition } from './TransitionProvider';

const HERO_VIEWBOX = { w: 1440, h: 900 };

export const HeroDraftingStage: React.FC = () => {
  const { navigateWithCurtain, coordinatesEnabled, toggleCoordinates } =
    useSiteTransition();
  const stageRef = useRef<HTMLElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 720, y: 420 });
  const targetRef = useRef({ x: 720, y: 420 });
  const currentRef = useRef({ x: 720, y: 420 });
  const [sculptureError, setSculptureError] = useState(false);
  const [cutawayError, setCutawayError] = useState(false);

  // Subtle entrance choreography respecting reduced motion
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, stage);

    return () => ctx.revert();
  }, []);

  // Smooth rAF-interpolated coordinate tracking for SVG bezier paths & kinetic mark
  useEffect(() => {
    if (!coordinatesEnabled) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const stage = stageRef.current;

    const handleMove = (e: PointerEvent) => {
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * HERO_VIEWBOX.w;
      const ny = ((e.clientY - rect.top) / rect.height) * HERO_VIEWBOX.h;
      targetRef.current = {
        x: Math.max(80, Math.min(HERO_VIEWBOX.w - 80, nx)),
        y: Math.max(80, Math.min(HERO_VIEWBOX.h - 80, ny)),
      };
    };

    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      const dx = t.x - c.x;
      const dy = t.y - c.y;
      if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
        c.x += dx * 0.09;
        c.y += dy * 0.09;
        setPointer({ x: c.x, y: c.y });

        if (sculptureRef.current) {
          const offsetX = ((c.x - 720) / 720) * 18;
          const offsetY = ((c.y - 420) / 450) * 14;
          const rot = ((c.x - 720) / 720) * 3.5;
          sculptureRef.current.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [coordinatesEnabled]);

  // Live anchor coordinates mapped into SVG viewBox (clear of left/right text columns)
  const thesisAnchor = { x: 432, y: 398 };
  const centerAnchor = {
    x: coordinatesEnabled ? 720 + (pointer.x - 720) * 0.08 : 720,
    y: coordinatesEnabled ? 410 + (pointer.y - 420) * 0.08 : 410,
  };
  const cutawayAnchor = { x: 1126, y: 268 };
  const floorAnchor = { x: 720, y: 745 };

  const pathThesisToCenter = buildCubicBezierPath(thesisAnchor, centerAnchor, 0.22);
  const pathCenterToCutaway = buildCubicBezierPath(centerAnchor, cutawayAnchor, -0.2);
  const pathCenterToFloor = buildCubicBezierPath(centerAnchor, floorAnchor, 0.16);
  const pathCutawayToSide = buildCubicBezierPath(
    { x: 1210, y: 318 },
    { x: 1095, y: 500 },
    0.24,
  );

  return (
    <section
      id="top"
      ref={stageRef}
      className="relative min-h-[100svh] w-full bg-[#eaeae6] text-[#111110] drafting-grid overflow-hidden flex flex-col justify-between pt-20 sm:pt-24"
    >
      {/* Perimeter drafting registration ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-6 sm:left-10 text-[#111110]/35"
      >
        <span className="crosshair block" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-6 sm:right-10 text-[#111110]/35"
      >
        <span className="crosshair block" />
      </div>

      {/* Live SVG coordinate paths layer (desktop primary craft) */}
      <svg
        viewBox={`0 0 ${HERO_VIEWBOX.w} ${HERO_VIEWBOX.h}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-10"
      >
        {/* Architectural curved framing brackets around the central sculpture */}
        <path
          d="M 520 190 Q 520 112 602 112 L 642 112"
          fill="none"
          stroke="rgba(17,17,16,0.34)"
          strokeWidth="1"
        />
        <path
          d="M 920 190 Q 920 112 838 112 L 798 112"
          fill="none"
          stroke="rgba(17,17,16,0.34)"
          strokeWidth="1"
        />
        <path
          d="M 520 620 Q 520 704 602 704 L 642 704"
          fill="none"
          stroke="rgba(17,17,16,0.34)"
          strokeWidth="1"
        />
        <path
          d="M 920 620 Q 920 704 838 704 L 798 704"
          fill="none"
          stroke="rgba(17,17,16,0.34)"
          strokeWidth="1"
        />

        {/* Curved dotted trajectories connecting focal elements */}
        <path
          d={pathThesisToCenter}
          fill="none"
          stroke="rgba(17,17,16,0.38)"
          strokeWidth="1.1"
          strokeDasharray="3 5"
        />
        <path
          d={pathCenterToCutaway}
          fill="none"
          stroke={coordinatesEnabled ? '#ff3b1f' : 'rgba(17,17,16,0.38)'}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <path
          d={pathCenterToFloor}
          fill="none"
          stroke="rgba(17,17,16,0.28)"
          strokeWidth="1"
          strokeDasharray="2 5"
        />
        <path
          d={pathCutawayToSide}
          fill="none"
          stroke="rgba(17,17,16,0.30)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Anchor square reticles */}
        {coordinatesEnabled && (
          <>
            <rect
              x={centerAnchor.x - 8}
              y={centerAnchor.y - 8}
              width="16"
              height="16"
              fill="none"
              stroke="#ff3b1f"
              strokeWidth="1.4"
            />
            <circle cx={centerAnchor.x} cy={centerAnchor.y} r="2.2" fill="#ff3b1f" />
            <text
              x={1012}
              y={144}
              fill="#111110"
              fontSize="11"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              x:{formatCoord(pointer.x)} y:{formatCoord(pointer.y)}
            </text>

            <rect
              x={cutawayAnchor.x - 6}
              y={cutawayAnchor.y - 6}
              width="12"
              height="12"
              fill="none"
              stroke="#ff3b1f"
              strokeWidth="1.2"
            />
            <rect
              x={thesisAnchor.x - 5}
              y={thesisAnchor.y - 5}
              width="10"
              height="10"
              fill="#eaeae6"
              stroke="#111110"
              strokeWidth="1.2"
            />
            <circle cx={floorAnchor.x} cy={floorAnchor.y} r="3" fill="#ff3b1f" />
          </>
        )}
      </svg>

      {/* Main 3-column architectural stage (no stacking context wrapper so mix-blend-multiply reaches the vermilion disc & bone-grey grid) */}
      <div className="relative flex-1 max-w-[1440px] w-full mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6 lg:py-0">
        {/* Left: Restrained thesis & single primary action */}
        <div
          data-hero-reveal
          className="relative z-20 lg:col-span-4 flex flex-col items-start gap-6 order-2 lg:order-1"
        >
          <p className="text-[12px] font-coord tracking-[0.06em] text-[#55554f]">
            {PROFILE.roleLine}
            <span className="mx-2 text-[#ff3b1f]" aria-hidden="true">
              /
            </span>
            {PROFILE.company}
          </p>

          <p className="text-[20px] sm:text-[24px] lg:text-[26px] leading-[1.28] tracking-[-0.015em] text-[#111110] font-normal max-w-[26ch]">
            {PROFILE.thesis}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                navigateWithCurtain('#work', 'Project Map');
              }}
              className="group inline-flex items-center gap-3 rounded-sm bg-[#111110] text-[#eaeae6] px-5 py-3 text-[13px] font-medium hover:bg-[#ff3b1f] transition-colors duration-200 whitespace-nowrap"
            >
              <span>Explore Work Map</span>
              <FiArrowDownRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <button
              type="button"
              onClick={toggleCoordinates}
              aria-pressed={coordinatesEnabled}
              className="inline-flex items-center gap-2 rounded-sm border border-[#111110]/20 bg-[#f4f4f0]/75 px-3.5 py-2.5 text-[12px] font-coord text-[#111110] hover:border-[#111110] transition-colors whitespace-nowrap"
            >
              <span
                className={`w-2 h-2 transition-colors ${
                  coordinatesEnabled ? 'bg-[#ff3b1f]' : 'bg-[#111110]/25'
                }`}
                aria-hidden="true"
              />
              <span>Coordinates {coordinatesEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>

        {/* Center: Split/offset sculptural kinetic mark with vermilion arc */}
        <div
          data-hero-reveal
          className="lg:col-span-5 relative flex items-center justify-center order-1 lg:order-2 py-4 lg:py-0"
        >
          <div className="relative w-[290px] sm:w-[370px] lg:w-[440px] aspect-[3/4] flex items-center justify-center">
            {/* Iconic vermilion focal disc sliced behind sculpture */}
            <div
              aria-hidden="true"
              className="absolute w-[62%] aspect-square rounded-full bg-[#ff3b1f] -translate-x-6 -translate-y-2 opacity-[0.94]"
              style={{
                clipPath:
                  'polygon(0 0, 52% 0, 52% 48%, 100% 48%, 100% 100%, 48% 100%, 48% 52%, 0 52%)',
              }}
            />

            {/* Kinetic wireframe/aluminum astrolabe seamlessly multiplied onto bone-grey & vermilion disc */}
            <div
              ref={sculptureRef}
              className="relative z-10 w-full h-full will-change-transform transition-transform duration-150 ease-out mix-blend-multiply"
            >
              {!sculptureError ? (
                <img
                  src="/images/hero-kinetic-sculpture.jpg"
                  alt="Abstract brushed-aluminum and wireframe kinetic sculpture"
                  referrerPolicy="no-referrer"
                  onError={() => setSculptureError(true)}
                  className="w-full h-full object-contain select-none pointer-events-none"
                  style={{
                    filter: 'contrast(1.26) brightness(1.15) grayscale(0.3)',
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-56 h-56 rounded-full border border-[#111110]/40 flex items-center justify-center">
                    <div className="w-36 h-36 rounded-full border border-dashed border-[#ff3b1f]" />
                  </div>
                </div>
              )}
            </div>

            {/* Subtle corner crosshair markers */}
            <span
              aria-hidden="true"
              className="hidden sm:block absolute top-6 left-2 crosshair text-[#111110]/45"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute bottom-8 right-2 crosshair text-[#111110]/45"
            />
          </div>
        </div>

        {/* Right: Inverted obsidian cutaway peek card (Aida & You × Light Origins) */}
        <div
          data-hero-reveal
          className="relative z-20 lg:col-span-3 flex flex-col items-start lg:items-end justify-between gap-6 order-3"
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
                  src="/images/hero-cutaway-dark.jpg"
                  alt="Minimal white wireframe schematic on matte obsidian surface"
                  referrerPolicy="no-referrer"
                  onError={() => setCutawayError(true)}
                  className="w-full h-full object-cover mix-blend-screen opacity-90 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full drafting-grid opacity-30" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#141413] via-transparent to-transparent" />
              <span className="absolute top-3 right-3 w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-[#eaeae6] group-hover:bg-[#ff3b1f] group-hover:border-[#ff3b1f] transition-colors">
                <FiArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="p-4 flex flex-col gap-1">
              <span className="font-coord text-[10px] tracking-[0.14em] uppercase text-[#eaeae6]/55">
                {FEATURED_SYSTEM.eyebrow}
              </span>
              <span className="font-display text-xl text-[#eaeae6]">
                {FEATURED_SYSTEM.title}
              </span>
              <span className="text-[12px] text-[#eaeae6]/68">
                {FEATURED_SYSTEM.status} · Explore architecture
              </span>
            </div>
          </a>

          <p className="hidden lg:block font-coord text-[11px] leading-[1.6] text-right text-[#55554f] max-w-[24ch]">
            {PROFILE.locationNote}
          </p>
        </div>
      </div>

      {/* Bottom floor band: Massive architectural display wordmark */}
      <div
        ref={wordmarkRef}
        className="relative z-20 w-full px-3 sm:px-6 pb-3 sm:pb-5"
      >
        <div className="max-w-[1440px] mx-auto bg-[#e0e0da] border border-[#111110]/10 rounded-xl sm:rounded-2xl px-4 sm:px-8 pt-4 sm:pt-6 pb-3 sm:pb-5 flex flex-col gap-2 overflow-hidden">
          <div className="flex items-center justify-between gap-4 text-[11px] font-coord text-[#55554f]">
            <span>01 / Portfolio Monograph</span>
            <span>React · Next.js · TypeScript · Design Systems</span>
          </div>
          <h1
            className="font-display text-[#111110] uppercase leading-[0.86] tracking-[0.012em] select-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ fontSize: 'clamp(2.85rem, 11.4vw, 10.6rem)' }}
          >
            {PROFILE.wordmark}
          </h1>
        </div>
      </div>
    </section>
  );
};

export default HeroDraftingStage;
