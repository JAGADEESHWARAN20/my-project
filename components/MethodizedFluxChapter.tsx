import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { FEATURED_SYSTEM, TOOLS_BY_ID } from '../lib/portfolioData';
import { ToolIcon } from './ToolIcon';

gsap.registerPlugin(ScrollTrigger);

export const MethodizedFluxChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=135%',
          pin: true,
          scrub: 0.4,
          onUpdate: (self) => {
            const idx = Math.min(
              FEATURED_SYSTEM.pillars.length - 1,
              Math.floor(self.progress * FEATURED_SYSTEM.pillars.length),
            );
            setActiveIndex(idx);
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const activePillar = FEATURED_SYSTEM.pillars[activeIndex];

  return (
    <section
      id="system"
      ref={sectionRef}
      className="relative w-full min-h-[100svh] bg-[#e2e2dc] text-[#111110] border-t border-[#111110]/12 flex items-center pt-24 pb-20 lg:pt-20 lg:pb-12 scroll-mt-0"
    >
      <div className="max-w-[1440px] w-full mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left: Bespoke physical modular acrylic visual + interactive SVG schematic overlay */}
        <div className="lg:col-span-6 relative">
          <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#eaeae6] border border-[#111110]/14">
            {!imgError ? (
              <img
                src={FEATURED_SYSTEM.image}
                alt={FEATURED_SYSTEM.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full drafting-grid" />
            )}

            {/* Dynamic SVG signal overlay highlighting active pillar */}
            <svg
              viewBox="0 0 640 400"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Layer 1: Composable Primitives brackets */}
              <g
                className="transition-opacity duration-300"
                opacity={activeIndex === 0 ? 1 : 0}
              >
                <rect
                  x="76"
                  y="74"
                  width="156"
                  height="112"
                  fill="none"
                  stroke="#111110"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <circle cx="76" cy="74" r="3.5" fill="#ff3b1f" />
                <text
                  x="88"
                  y="94"
                  fill="#111110"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  01 / PRIMITIVES
                </text>
              </g>

              {/* Layer 2: Flux State Flow path */}
              <g
                className="transition-opacity duration-300"
                opacity={activeIndex === 1 ? 1 : 0}
              >
                <path
                  d="M 140 280 C 260 110, 380 290, 520 140"
                  fill="none"
                  stroke="#ff3b1f"
                  strokeWidth="2.2"
                />
                <circle cx="140" cy="280" r="4.5" fill="#111110" />
                <circle cx="330" cy="200" r="4.5" fill="#ff3b1f" />
                <circle cx="520" cy="140" r="4.5" fill="#111110" />
                <text
                  x="390"
                  y="246"
                  fill="#111110"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  02 / FLUX ROUTE
                </text>
              </g>

              {/* Layer 3: Lightweight Runtime crosshair */}
              <g
                className="transition-opacity duration-300"
                opacity={activeIndex === 2 ? 1 : 0}
              >
                <circle
                  cx="320"
                  cy="200"
                  r="92"
                  fill="none"
                  stroke="#111110"
                  strokeWidth="1.2"
                  strokeDasharray="6 6"
                />
                <line
                  x1="320"
                  y1="88"
                  x2="320"
                  y2="312"
                  stroke="#ff3b1f"
                  strokeWidth="1"
                />
                <text
                  x="332"
                  y="112"
                  fill="#111110"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  03 / RUNTIME
                </text>
              </g>
            </svg>

            {/* Bottom caption inside drafting frame */}
            <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[10px] font-coord text-[#111110]/75 bg-[#eaeae6]/85 backdrop-blur-sm px-3 py-1.5 rounded-sm">
              <span>{FEATURED_SYSTEM.subtitle}</span>
              <span>{FEATURED_SYSTEM.status}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#55554f]">
              {FEATURED_SYSTEM.tools.map((toolId) => {
                const tool = TOOLS_BY_ID[toolId];
                if (!tool) return null;
                return (
                  <span
                    key={toolId}
                    className="inline-flex items-center gap-1.5 text-[#111110]/80"
                  >
                    <ToolIcon id={toolId} className="w-3.5 h-3.5" />
                    <span>{tool.name}</span>
                  </span>
                );
              })}
            </div>
            <span className="font-coord text-[11px] text-[#55554f]">
              Chapter {activePillar.index} / 03
            </span>
          </div>
        </div>

        {/* Right: Narrative copy & interactive stepped pillars */}
        <div className="lg:col-span-6 flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="font-coord text-[11px] uppercase tracking-[0.16em] text-[#55554f]">
              03 / {FEATURED_SYSTEM.eyebrow}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.95] text-[#111110]">
              {FEATURED_SYSTEM.title}
            </h2>
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#55554f] max-w-[54ch] mt-1">
              {FEATURED_SYSTEM.summary}
            </p>
          </div>

          <div className="border-t border-[#111110]/15 divide-y divide-[#111110]/12">
            {FEATURED_SYSTEM.pillars.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.index}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className="w-full py-5 text-left flex items-start gap-5 transition-colors group"
                >
                  <span
                    className={`font-coord text-[12px] pt-1 transition-colors shrink-0 ${
                      isActive
                        ? 'text-[#ff3b1f]'
                        : 'text-[#55554f] group-hover:text-[#111110]'
                    }`}
                  >
                    {pillar.index}
                  </span>
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className={`font-display text-2xl leading-none transition-colors ${
                          isActive ? 'text-[#111110]' : 'text-[#55554f] group-hover:text-[#111110]'
                        }`}
                      >
                        {pillar.title}
                      </h3>
                      <span className="hidden sm:inline font-coord text-[11px] text-[#55554f]">
                        {isActive ? 'Active' : ''}
                      </span>
                    </div>
                    <p
                      className={`text-[13px] transition-colors ${
                        isActive ? 'text-[#111110]/85' : 'text-[#55554f]/75'
                      }`}
                    >
                      {isActive ? pillar.description : pillar.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MethodizedFluxChapter;
