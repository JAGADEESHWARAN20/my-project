'use client';

import React, { useState } from 'react';
import { FiArrowUpRight, FiFolder, FiMove } from 'react-icons/fi';
import { PROJECTS } from '../../lib/portfolioData';

interface ProjectsFolderCardProps {
  onOpenFolder: (rect: DOMRect) => void;
  isArrangeMode?: boolean;
}

interface CoverThumbProps {
  src: string;
  alt: string;
  positionClass?: string;
}

const CoverThumb: React.FC<CoverThumbProps> = ({
  src,
  alt,
  positionClass = 'object-center',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="w-full h-full bg-gradient-to-br from-[#2a2a27] to-[#141413]"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${positionClass}`}
    />
  );
};

/**
 * Architectural Projects Folder Bento card consolidating all 6 builds inside
 * a single curated archive tile with an interactive fanned cover stack.
 */
export const ProjectsFolderCard: React.FC<ProjectsFolderCardProps> = ({
  onOpenFolder,
  isArrangeMode = false,
}) => {
  // Featured real covers fanned inside the dark folder pocket
  const shop = PROJECTS.find((p) => p.id === 'shop-with-dashboard');
  const movie = PROJECTS.find((p) => p.id === 'movie-app');
  const threejs = PROJECTS.find((p) => p.id === 'threejs-portfolio');
  const resume = PROJECTS.find((p) => p.id === 'resume-builder');
  const portfolioV1 = PROJECTS.find((p) => p.id === 'portfolio-v1');

  return (
    <button
      type="button"
      onClick={(e) => {
        if (isArrangeMode) return;
        onOpenFolder(e.currentTarget.getBoundingClientRect());
      }}
      aria-label={`Open Projects folder containing ${PROJECTS.length} builds`}
      className="bento-tile-dark group relative w-full h-full rounded-2xl overflow-hidden text-left flex flex-col justify-between p-5 sm:p-6"
    >
      {/* Subtle sculpted architectural folder-tab pocket silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-black via-[#191917]/95 to-[#1d1d1b]/90 border-t border-white/[0.11] rounded-t-[20px] transition-transform duration-500 ease-out group-hover:translate-y-1.5"
      >
        {/* Minimal left folder ear notch */}
        <div className="absolute -top-3.5 left-5 h-3.5 w-28 rounded-t-xl bg-[#1d1d1b] border-t border-x border-white/[0.11]" />
      </div>

      {/* Top Row: Folder label + unboxed count + open trigger */}
      <div className="relative z-20 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#eaeae6]/85">
          <FiFolder className="w-4 h-4 text-[#ff3b1f] shrink-0" />
          <span>Projects</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="text-[#eaeae6]/55 tabular-nums">
            {PROJECTS.length} builds
          </span>
        </div>

        {isArrangeMode ? (
          <FiMove className="w-4 h-4 text-[#ff3b1f] shrink-0" />
        ) : (
          <span className="w-8 h-8 rounded-lg border border-white/18 bg-white/[0.04] flex items-center justify-center text-[#eaeae6] group-hover:bg-[#ff3b1f] group-hover:border-[#ff3b1f] transition-colors shrink-0">
            <FiArrowUpRight className="w-4 h-4" />
          </span>
        )}
      </div>

      {/* Fanned Cover Stack inside the Projects folder pocket (compositor-only transforms) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 flex-1 w-full flex items-center justify-center my-2 min-h-[118px]"
      >
        {/* Far-left subtle card (Portfolio v1) */}
        {portfolioV1 && (
          <div className="hidden sm:block absolute z-10 w-[29%] aspect-[4/3] rounded-xl overflow-hidden border border-white/15 bg-[#1a1a18] shadow-2xl -translate-x-[108%] translate-y-4 -rotate-12 opacity-75 transition-transform duration-500 ease-out group-hover:-translate-x-[122%] group-hover:-rotate-[15deg] group-hover:translate-y-2">
            <CoverThumb
              src={portfolioV1.image}
              alt=""
              positionClass="object-left-top"
            />
          </div>
        )}

        {/* Far-right subtle card (3JS Portfolio) */}
        {threejs && (
          <div className="hidden sm:block absolute z-10 w-[29%] aspect-[4/3] rounded-xl overflow-hidden border border-white/15 bg-[#1a1a18] shadow-2xl translate-x-[108%] translate-y-4 rotate-12 opacity-75 transition-transform duration-500 ease-out group-hover:translate-x-[122%] group-hover:rotate-[15deg] group-hover:translate-y-2">
            <CoverThumb src={threejs.image} alt="" />
          </div>
        )}

        {/* Left mid card (Movie-App) */}
        {movie && (
          <div className="absolute z-20 w-[34%] sm:w-[32%] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 bg-[#1a1a18] shadow-2xl -translate-x-[62%] translate-y-1.5 -rotate-6 transition-transform duration-500 ease-out group-hover:-translate-x-[74%] group-hover:-rotate-9 group-hover:-translate-y-1">
            <CoverThumb src={movie.image} alt="" />
          </div>
        )}

        {/* Right mid card (Resume-Builder) */}
        {resume && (
          <div className="absolute z-20 w-[34%] sm:w-[32%] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 bg-[#1a1a18] shadow-2xl translate-x-[62%] translate-y-1.5 rotate-6 transition-transform duration-500 ease-out group-hover:translate-x-[74%] group-hover:rotate-9 group-hover:-translate-y-1">
            <CoverThumb src={resume.image} alt="" />
          </div>
        )}

        {/* Front focal card (Shop With Dashboard) */}
        {shop && (
          <div className="relative z-30 w-[40%] sm:w-[36%] aspect-[4/3] rounded-xl overflow-hidden border border-white/25 bg-[#1a1a18] shadow-[0_22px_40px_-14px_rgba(0,0,0,0.85)] -translate-y-1 transition-transform duration-500 ease-out group-hover:-translate-y-3 group-hover:scale-[1.03]">
            <CoverThumb src={shop.image} alt="" />
          </div>
        )}
      </div>

      {/* Bottom Folder Lockup + Categories (unboxed quiet metadata) */}
      <div className="relative z-20 flex items-end justify-between gap-4 pt-2">
        <div className="min-w-0">
          <h2 className="font-display text-3xl sm:text-[34px] leading-none text-[#eaeae6]">
            Selected Work
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#eaeae6]/62 mt-1.5 truncate">
            Full-Stack · UI &amp; Creative · Tools
          </p>
        </div>

        <span className="text-[12px] font-medium text-[#ff3b1f] group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
          Open folder →
        </span>
      </div>
    </button>
  );
};

export default ProjectsFolderCard;
