'use client';

import React from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { TOOLS } from '../../lib/portfolioData';
import { ToolIcon } from '../ToolIcon';

interface ToolsMarqueeProps {
  onOpenStack: (rect: DOMRect) => void;
  disabled?: boolean;
}

/**
 * Full-vermilion red seamless infinite horizontal marquee displaying crisp white
 * real icons and names for all 22 grounded tools and software.
 */
export const ToolsMarquee: React.FC<ToolsMarqueeProps> = ({
  onOpenStack,
  disabled = false,
}) => {
  const trackItems = [...TOOLS, ...TOOLS];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        if (disabled) return;
        onOpenStack(e.currentTarget.getBoundingClientRect());
      }}
      className="tools-marquee-container group relative w-full h-full min-h-[118px] rounded-2xl overflow-hidden flex flex-col justify-between text-left bg-[#dc2614] text-white border border-[#ff573d]/40 hover:border-white/50 shadow-[0_18px_36px_-22px_rgba(220,38,20,0.65)] transition-all duration-200 focus-visible:outline-[#111110]"
      aria-label="Tools and software stack — click to view all categories"
    >
      {/* Top row header */}
      <div className="px-4 sm:px-5 pt-4 flex items-center justify-between gap-3 w-full">
        <span className="text-[12px] font-semibold text-white/95 tracking-[0.01em]">
          Tools &amp; Software
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/85 group-hover:text-white transition-colors whitespace-nowrap">
          <span>View all</span>
          <FiArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Edge fades matching full red surface + high-contrast white scrolling track */}
      <div className="relative w-full overflow-hidden pb-5 pt-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#dc2614] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#dc2614] to-transparent z-10"
        />

        <div className="tools-marquee-track items-center gap-6 px-3">
          {trackItems.map((tool, index) => (
            <span
              key={`${tool.id}-${index}`}
              className="inline-flex items-center gap-2 shrink-0 text-[14px] font-semibold text-white whitespace-nowrap"
            >
              <ToolIcon id={tool.id} className="w-5 h-5 text-white shrink-0" />
              <span>{tool.name}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Subtle bottom count hint inside full-red poster tile */}
      <div className="px-4 sm:px-5 pb-3.5 flex items-center justify-between text-[11px] text-white/75">
        <span>Frontend · Backend · Design</span>
        <span className="tabular-nums font-medium">{TOOLS.length} tools</span>
      </div>
    </button>
  );
};

export default ToolsMarquee;
