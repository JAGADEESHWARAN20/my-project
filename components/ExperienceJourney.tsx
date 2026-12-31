import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { FiArrowUpRight } from 'react-icons/fi';
import { EXPERIENCE_JOURNEY, TOOLS_BY_ID } from '../lib/portfolioData';
import { ToolIcon } from './ToolIcon';

gsap.registerPlugin(ScrollTrigger);

export const ExperienceJourney: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // True sticky horizontal scroll rail driven directly by vertical scroll progress
  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const progressBar = progressBarRef.current;
    if (!section || !viewport || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setActiveIndex(EXPERIENCE_JOURNEY.length - 1);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(900, getScrollDistance() * 1.15)}`,
            pin: true,
            scrub: 0.55,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBar) {
                progressBar.style.transform = `scaleX(${self.progress})`;
              }
              const idx = Math.min(
                EXPERIENCE_JOURNEY.length - 1,
                Math.round(self.progress * (EXPERIENCE_JOURNEY.length - 1)),
              );
              setActiveIndex(idx);
            },
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full min-h-[100svh] bg-[#eaeae6] text-[#111110] border-t border-[#111110]/12 drafting-grid flex flex-col justify-between pt-24 pb-16 lg:pb-12 overflow-hidden"
    >
      {/* Top heading row (no AI-slop numbers or fake coordinates) */}
      <div className="w-full px-6 md:px-12 lg:px-16 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] text-[#55554f]">Career</p>
          <h2 className="font-display text-4xl sm:text-6xl leading-[0.95] text-[#111110]">
            Experience Journey
          </h2>
        </div>

        <p className="text-[14px] text-[#55554f] tabular-nums">
          Scroll to travel horizontally · {activeIndex + 1} of {EXPERIENCE_JOURNEY.length}
        </p>
      </div>

      {/* Horizontal sticky track with mathematically DEAD-CENTER horizontal spine line */}
      <div
        ref={viewportRef}
        className="relative w-full overflow-x-auto lg:overflow-hidden my-auto py-8 no-scrollbar"
      >
        <div
          ref={trackRef}
          className="relative flex flex-row items-start gap-8 lg:gap-14 px-6 md:px-12 lg:px-16 w-max will-change-transform"
        >
          {/* Continuous dead-center horizontal spine line running directly through milestone nodes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-6 right-6 md:left-12 md:right-12 lg:left-16 lg:right-16 h-[2px] bg-[#111110]/15 z-0"
            style={{ top: '27px' }}
          />
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-6 right-6 md:left-12 md:right-12 lg:left-16 lg:right-16 h-[2px] bg-[#ff3b1f] origin-left z-0 hidden lg:block"
            style={{ top: '27px', transform: 'scaleX(0)' }}
          />

          {EXPERIENCE_JOURNEY.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isCurrent = item.period === 'Present';

            return (
              <article
                key={item.id}
                className="relative z-10 w-[84vw] sm:w-[460px] lg:w-[540px] shrink-0 flex flex-col items-start gap-7"
              >
                {/* Milestone node dead-center on the 28px spine axis (node height 56px => center 28px) */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-colors duration-300 text-[13px] font-medium tabular-nums shrink-0 ${
                      isCurrent
                        ? 'bg-[#ff3b1f] border-[#ff3b1f] text-[#eaeae6]'
                        : isActive
                        ? 'bg-[#111110] border-[#111110] text-[#eaeae6]'
                        : 'bg-[#eaeae6] border-[#111110]/30 text-[#111110]'
                    }`}
                  >
                    {item.period === 'Present' ? 'Now' : item.index}
                  </div>
                  <span className="bg-[#eaeae6] px-2.5 text-[13px] font-medium text-[#55554f]">
                    {item.period}
                  </span>
                </div>

                {/* Role card (high-contrast inverted cutaway strictly for current role, clean bone-paper for prior) */}
                <div
                  className={`w-full rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 min-h-[300px] border transition-colors duration-300 ${
                    isCurrent
                      ? 'cutaway-panel border-white/10'
                      : 'bg-[#f4f4f0] border-[#111110]/14 text-[#111110]'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 text-[14px] font-medium w-fit transition-colors ${
                          isCurrent
                            ? 'text-[#eaeae6]/80 hover:text-[#ff3b1f]'
                            : 'text-[#55554f] hover:text-[#ff3b1f]'
                        }`}
                      >
                        <span>{item.company}</span>
                        <FiArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                    ) : (
                      <p
                        className={`text-[14px] font-medium ${
                          isCurrent ? 'text-[#eaeae6]/80' : 'text-[#55554f]'
                        }`}
                      >
                        {item.company}
                      </p>
                    )}

                    <h3
                      className={`font-display text-3xl sm:text-4xl leading-[0.98] ${
                        isCurrent ? 'text-[#eaeae6]' : 'text-[#111110]'
                      }`}
                    >
                      {item.role}
                    </h3>

                    <p
                      className={`text-[15px] leading-[1.6] ${
                        isCurrent ? 'text-[#eaeae6]/78' : 'text-[#55554f]'
                      }`}
                    >
                      {item.summary}
                    </p>
                  </div>

                  <div
                    className={`pt-4 border-t flex flex-wrap items-center gap-x-4 gap-y-2.5 ${
                      isCurrent ? 'border-white/12' : 'border-[#111110]/12'
                    }`}
                  >
                    {item.tools.map((toolId) => {
                      const tool = TOOLS_BY_ID[toolId];
                      if (!tool) return null;
                      return (
                        <span
                          key={toolId}
                          className={`inline-flex items-center gap-1.5 text-[12px] ${
                            isCurrent ? 'text-[#eaeae6]/80' : 'text-[#111110]/80'
                          }`}
                        >
                          <ToolIcon id={toolId} className="w-3.5 h-3.5" />
                          <span>{tool.name}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom progress indicator bar */}
      <div className="w-full px-6 md:px-12 lg:px-16 flex items-center justify-between text-[13px] text-[#55554f]">
        <span>Visual Craft → Full-Stack → Production → AI Research</span>
        <span className="hidden sm:inline">Rewindrite Electric Private Limited</span>
      </div>
    </section>
  );
};

export default ExperienceJourney;
