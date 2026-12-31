'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { EXPERIENCE_JOURNEY, TOOLS_BY_ID } from '../../lib/portfolioData';
import { ToolIcon } from '../ToolIcon';

interface ExperienceBentoCardProps {
  onOpenFull: (rect: DOMRect) => void;
  disabled?: boolean;
}

/**
 * Right-bottom 3:4 Experience Bento card featuring:
 * - Refined typographic hierarchy with generous horizontal breathing room
 * - Crisp top-right Left/Right arrow navigation buttons
 * - Minimalist left-side vertical hairline timeline (sharp square ticks, zero bulky circles)
 */
export const ExperienceBentoCard: React.FC<ExperienceBentoCardProps> = ({
  onOpenFull,
  disabled = false,
}) => {
  // Default to the latest / current role (Rewindrite Electric Private Limited)
  const [activeIdx, setActiveIdx] = useState(EXPERIENCE_JOURNEY.length - 1);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeRole = EXPERIENCE_JOURNEY[activeIdx];
  const totalRoles = EXPERIENCE_JOURNEY.length;
  const progressRatio = totalRoles > 1 ? activeIdx / (totalRoles - 1) : 1;

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
    );
  }, [activeIdx]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + totalRoles) % totalRoles);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % totalRoles);
  };

  return (
    <section
      ref={cardRef}
      aria-label="Experience timeline"
      className="bento-tile-dark relative w-full h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden"
    >
      {/* Subtle architectural schematic backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
      >
        <img
          src="/images/hero-cutaway-dark.webp"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover mix-blend-screen"
        />
      </div>

      {/* Top Row: Eyebrow + compact tabular counter + Top-Right ← / → buttons */}
      <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[12px] font-medium text-[#ff3b1f]">
            Experience
          </span>
          <span aria-hidden="true" className="text-white/25 text-[11px]">
            ·
          </span>
          <span className="text-[11px] text-[#eaeae6]/50 tabular-nums whitespace-nowrap">
            {activeIdx + 1} of {totalRoles}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous experience role"
            className="w-7 h-7 rounded-lg border border-white/18 bg-white/[0.04] flex items-center justify-center text-[#eaeae6] hover:bg-[#ff3b1f] hover:border-[#ff3b1f] transition-colors"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next experience role"
            className="w-7 h-7 rounded-lg border border-white/18 bg-white/[0.04] flex items-center justify-center text-[#eaeae6] hover:bg-[#ff3b1f] hover:border-[#ff3b1f] transition-colors"
          >
            <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Role Detail Block: spacious typography with crisp hierarchy */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col gap-2 min-h-0"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px] font-medium text-[#ff3b1f]">
            {activeRole.period}
          </span>
          <h3 className="font-display text-[28px] sm:text-[31px] leading-[0.98] text-[#eaeae6] tracking-[0.008em]">
            {activeRole.role}
          </h3>
          {activeRole.url ? (
            <a
              href={activeRole.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#eaeae6]/78 hover:text-[#ff3b1f] transition-colors w-fit max-w-full mt-0.5"
            >
              <span className="truncate">{activeRole.company}</span>
              <FiArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          ) : (
            <span className="text-[12.5px] font-medium text-[#eaeae6]/78 truncate mt-0.5">
              {activeRole.company}
            </span>
          )}
        </div>

        <p className="text-[13px] leading-[1.48] text-[#eaeae6]/70 line-clamp-3">
          {activeRole.summary}
        </p>

        {/* Quiet single-row tool icons for active role */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[#eaeae6]/75">
          {activeRole.tools.slice(0, 6).map((toolId) => {
            const tool = TOOLS_BY_ID[toolId];
            if (!tool) return null;
            return (
              <span
                key={toolId}
                title={tool.name}
                aria-label={tool.name}
                className="inline-flex items-center justify-center"
              >
                <ToolIcon id={toolId} className="w-3.5 h-3.5 shrink-0" />
              </span>
            );
          })}
        </div>
      </div>

      {/* Left-Side Vertical Hairline Timeline (minimalist sharp ticks, zero bulky number bubbles) */}
      <div
        role="tablist"
        aria-label="Career stages"
        className="relative z-10 flex flex-col justify-between gap-1 pl-5 pt-2 pb-1 border-t border-white/10"
      >
        {/* Base vertical hairline rail spanning cleanly from first tick center to last tick center */}
        <div
          aria-hidden="true"
          className="absolute left-[3px] top-[21px] bottom-[17px] w-px bg-white/15"
        />
        {/* Animated vermilion progress rail */}
        <div
          aria-hidden="true"
          className="absolute left-[3px] top-[21px] bottom-[17px] w-px bg-[#ff3b1f] origin-top transition-transform duration-300 ease-out"
          style={{ transform: `scaleY(${progressRatio})` }}
        />

        {EXPERIENCE_JOURNEY.map((item, idx) => {
          const isActive = idx === activeIdx;
          const isPast = idx < activeIdx;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${item.role} at ${item.company}`}
              onClick={() => setActiveIdx(idx)}
              className="group relative w-full py-1 flex items-center justify-between gap-2 text-left transition-colors"
            >
              {/* Small sharp architectural square tick centered dead-on the 1px hairline at x=3.5px */}
              <span
                aria-hidden="true"
                className={`absolute -left-[20px] top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-[1.5px] transition-all duration-200 ${
                  isActive
                    ? 'bg-[#ff3b1f] scale-110'
                    : isPast
                    ? 'bg-[#eaeae6]/90'
                    : 'bg-[#141413] border border-white/35 group-hover:border-white/75'
                }`}
              />
              <span
                className={`text-[12px] truncate transition-colors ${
                  isActive
                    ? 'text-[#eaeae6] font-semibold'
                    : isPast
                    ? 'text-[#eaeae6]/68 group-hover:text-[#eaeae6]'
                    : 'text-[#eaeae6]/48 group-hover:text-[#eaeae6]/80'
                }`}
              >
                {item.company.replace(' Private Limited', '')}
              </span>
              <span
                className={`text-[11px] shrink-0 transition-colors ${
                  isActive ? 'text-[#ff3b1f] font-medium' : 'text-[#eaeae6]/38'
                }`}
              >
                {item.period}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Expand trigger for full Experience modal */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled || !cardRef.current) return;
          onOpenFull(cardRef.current.getBoundingClientRect());
        }}
        className="relative z-10 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[12px] text-[#eaeae6]/70 hover:text-[#ff3b1f] transition-colors shrink-0"
      >
        <span>Full career timeline</span>
        <FiArrowUpRight className="w-3.5 h-3.5 shrink-0" />
      </button>
    </section>
  );
};

export default ExperienceBentoCard;
