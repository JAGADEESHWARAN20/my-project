'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BiDownload } from 'react-icons/bi';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { SiX } from 'react-icons/si';
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiCopy,
  FiMail,
  FiX,
} from 'react-icons/fi';
import {
  EXPERIENCE_JOURNEY,
  FEATURED_SYSTEM,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  TOOL_CATEGORIES,
  TOOLS,
  TOOLS_BY_ID,
  type ProjectCategory,
} from '../../lib/portfolioData';
import {
  computeFlipDelta,
  filterProjectsByCategory,
  getAdjacentProjectId,
  type RectLike,
} from '../../lib/bentoUtils';
import { ToolIcon } from '../ToolIcon';

export type ExpandedTarget =
  | { kind: 'project'; projectId: string }
  | { kind: 'system' }
  | { kind: 'experience' }
  | { kind: 'stack' }
  | { kind: 'contact' }
  | { kind: 'work' };

interface ExpandedFrameOverlayProps {
  target: ExpandedTarget;
  originRect: RectLike | null;
  onChangeTarget: (next: ExpandedTarget) => void;
  onClose: () => void;
}

const PROJECT_IDS = PROJECTS.map((p) => p.id);

export const ExpandedFrameOverlay: React.FC<ExpandedFrameOverlayProps> = ({
  target,
  originRect,
  onChangeTarget,
  onClose,
}) => {
  const backdropRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const [fluxPillarIdx, setFluxPillarIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [workCategory, setWorkCategory] = useState<ProjectCategory>('All');

  const filteredProjects = filterProjectsByCategory(PROJECTS, workCategory);

  // Smooth shared-element FLIP morph from clicked Bento tile rect into padded viewport frame
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    if (!frame || !backdrop) return;
    isClosingRef.current = false;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(frame, { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 });
      return;
    }

    const toRect = frame.getBoundingClientRect();
    if (originRect && originRect.width > 0 && originRect.height > 0) {
      const { dx, dy, sx, sy } = computeFlipDelta(originRect, toRect);
      gsap.fromTo(
        frame,
        { x: dx, y: dy, scaleX: sx, scaleY: sy, opacity: 0.72 },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          duration: 0.46,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    } else {
      gsap.fromTo(
        frame,
        { y: 24, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
  }, [originRect]);

  // Reset scroll top when switching between projects inside the open frame
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [target]);

  const handleClose = React.useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!frame || !backdrop || reduced) {
      onClose();
      return;
    }

    const currentRect = frame.getBoundingClientRect();
    if (originRect && originRect.width > 0 && originRect.height > 0) {
      const { dx, dy, sx, sy } = computeFlipDelta(originRect, currentRect);
      gsap.to(frame, {
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
        opacity: 0,
        duration: 0.34,
        ease: 'power3.in',
      });
    } else {
      gsap.to(frame, { y: 18, scale: 0.96, opacity: 0, duration: 0.26, ease: 'power2.in' });
    }
    gsap.to(backdrop, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: onClose,
    });
  }, [onClose, originRect]);

  // Keyboard Escape and Left/Right project stepping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (target.kind === 'project') {
        if (e.key === 'ArrowRight') {
          const next = getAdjacentProjectId(PROJECT_IDS, target.projectId, 'next');
          if (next) onChangeTarget({ kind: 'project', projectId: next });
        } else if (e.key === 'ArrowLeft') {
          const prev = getAdjacentProjectId(PROJECT_IDS, target.projectId, 'prev');
          if (prev) onChangeTarget({ kind: 'project', projectId: prev });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, handleClose, onChangeTarget]);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => undefined);
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const activeProject =
    target.kind === 'project'
      ? PROJECTS.find((p) => p.id === target.projectId) ?? PROJECTS[0]
      : null;

  const headerTitle =
    target.kind === 'project' && activeProject
      ? activeProject.title
      : target.kind === 'system'
      ? FEATURED_SYSTEM.title
      : target.kind === 'experience'
      ? 'Experience'
      : target.kind === 'stack'
      ? 'Tools & Software'
      : target.kind === 'work'
      ? 'Projects'
      : 'Contact';

  const headerSubtitle =
    target.kind === 'project' && activeProject
      ? `${activeProject.category} · ${activeProject.scope}`
      : target.kind === 'system'
      ? FEATURED_SYSTEM.subtitle
      : target.kind === 'experience'
      ? 'Career progression across design, engineering, and AI workflows'
      : target.kind === 'stack'
      ? 'Core languages, frameworks, data stores, and design software'
      : target.kind === 'work'
      ? 'Six selected builds across dashboards, creative 3D, and utilities'
      : 'Direct inquiry and social channels';

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6 md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle}
    >
      {/* Frosted backdrop dismissing on click */}
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="frame-backdrop absolute inset-0"
      />

      {/* Full-viewport framed modal with balanced outer margin & internal padding */}
      <div
        ref={frameRef}
        className="relative z-10 w-full h-full max-w-[1440px] max-h-[92svh] rounded-3xl bg-[#f4f4f0] border border-[#111110]/14 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Crisp top modal bar */}
        <div className="px-6 sm:px-8 md:px-10 py-5 border-b border-[#111110]/10 flex items-center justify-between gap-4 shrink-0 bg-[#f4f4f0]">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl leading-none text-[#111110] truncate">
              {headerTitle}
            </h2>
            <p className="text-[13px] text-[#55554f] mt-1 truncate">{headerSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close expanded view"
            className="w-10 h-10 rounded-full border border-[#111110]/15 flex items-center justify-center text-[#111110] hover:bg-[#111110] hover:text-[#eaeae6] transition-colors shrink-0"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable inner body inside the framed modal */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-6 sm:px-8 md:px-10 py-5 sm:py-6 md:py-7"
        >
          {/* 1. PROJECT CASE STUDY VIEW */}
          {target.kind === 'project' && activeProject && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#141413] aspect-[4/3] lg:aspect-auto lg:h-[340px]">
                  {activeProject.customPreview === 'cookie-banner' ? (
                    <div className="w-full h-full flex items-center justify-center p-8 drafting-grid bg-[#eaeae6]">
                      <div className="w-full max-w-md rounded-2xl bg-[#141413] text-[#eaeae6] p-6 shadow-2xl border border-white/10 flex flex-col gap-5">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-display text-2xl">Cookie Preferences</span>
                          <p className="text-sm text-[#eaeae6]/70">
                            Lightweight zero-dependency consent banner built in semantic HTML, CSS, and vanilla JavaScript.
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-4 py-2 rounded-md bg-[#ff3b1f] text-[#eaeae6] text-xs font-medium">
                            Accept
                          </span>
                          <span className="px-4 py-2 rounded-md border border-white/20 text-[#eaeae6]/85 text-xs font-medium">
                            Decline
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={activeProject.image}
                      alt={activeProject.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-5">
                    <p className="text-lg sm:text-xl leading-[1.45] text-[#111110]">
                      {activeProject.summary}
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#111110]/10 text-sm">
                      <div>
                        <span className="block text-[12px] text-[#55554f]">Role</span>
                        <span className="font-medium text-[#111110]">{activeProject.role}</span>
                      </div>
                      <div>
                        <span className="block text-[12px] text-[#55554f]">Deliverable</span>
                        <span className="font-medium text-[#111110]">{activeProject.deliverable}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#111110]/10 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                      {activeProject.tools.map((toolId) => {
                        const tool = TOOLS_BY_ID[toolId];
                        if (!tool) return null;
                        return (
                          <span
                            key={toolId}
                            className="inline-flex items-center gap-1.5 text-[13px] text-[#111110]/85"
                          >
                            <ToolIcon id={toolId} className="w-4 h-4" />
                            <span>{tool.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-[#ff3b1f] text-[#eaeae6] px-5 py-2.5 text-[13px] font-medium hover:bg-[#111110] transition-colors whitespace-nowrap"
                      >
                        <span>Visit Live Site</span>
                        <FiArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                    {activeProject.repoUrl && (
                      <a
                        href={activeProject.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-[#111110] text-[#eaeae6] px-5 py-2.5 text-[13px] font-medium hover:bg-[#ff3b1f] transition-colors whitespace-nowrap"
                      >
                        <FaGithub className="w-4 h-4" />
                        <span>View Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#111110]/12">
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-xl text-[#111110]">Overview</h3>
                  <p className="text-[15px] leading-[1.6] text-[#55554f]">
                    {activeProject.overview}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-xl text-[#111110]">Architecture</h3>
                  <p className="text-[15px] leading-[1.6] text-[#55554f]">
                    {activeProject.architecture}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-xl text-[#111110]">Outcome</h3>
                  <p className="text-[15px] leading-[1.6] text-[#55554f]">
                    {activeProject.outcome}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#111110]/12 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    const prev = getAdjacentProjectId(PROJECT_IDS, activeProject.id, 'prev');
                    if (prev) onChangeTarget({ kind: 'project', projectId: prev });
                  }}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap"
                >
                  <FiArrowLeft className="w-4 h-4" />
                  <span>Previous Project</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: 'work' })}
                  className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-[#55554f] hover:text-[#111110] transition-colors whitespace-nowrap"
                >
                  <span>All Projects ({PROJECTS.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = getAdjacentProjectId(PROJECT_IDS, activeProject.id, 'next');
                    if (next) onChangeTarget({ kind: 'project', projectId: next });
                  }}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap"
                >
                  <span>Next Project</span>
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* 2. PROJECTS FOLDER VIEW (All 6 builds consolidated inside) */}
          {target.kind === 'work' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#eaeae6] border border-[#111110]/10"
                >
                  {PROJECT_CATEGORIES.map((category) => {
                    const active = workCategory === category;
                    const count = filterProjectsByCategory(PROJECTS, category).length;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setWorkCategory(category)}
                        className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#141413] text-[#eaeae6]'
                            : 'text-[#55554f] hover:text-[#111110]'
                        }`}
                      >
                        {category} <span className="opacity-60 tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="text-[12px] text-[#55554f] tabular-nums">
                  Showing {filteredProjects.length} of {PROJECTS.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onChangeTarget({ kind: 'project', projectId: project.id })}
                    className="group rounded-2xl overflow-hidden bg-[#eaeae6] border border-[#111110]/12 text-left flex flex-col hover:border-[#111110]/35 transition-colors"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141413]">
                      {project.customPreview === 'cookie-banner' ? (
                        <div className="w-full h-full flex items-center justify-center p-5 drafting-grid bg-[#eaeae6]">
                          <div className="w-full rounded-xl bg-[#141413] text-[#eaeae6] p-4 border border-white/10">
                            <span className="block font-display text-lg">Consent Banner</span>
                            <span className="block text-[11px] text-[#eaeae6]/60 mt-1">
                              Zero-dependency UI
                            </span>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                            project.id === 'portfolio-v1' ? 'object-left-top' : 'object-center'
                          }`}
                        />
                      )}
                    </div>
                    <div className="p-5 flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-xl text-[#111110]">{project.title}</span>
                        <span className="text-[12px] text-[#55554f] whitespace-nowrap">
                          {project.category}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#55554f] line-clamp-2 leading-[1.45]">
                        {project.summary}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. METHODIZED FLUX SYSTEM VIEW */}
          {target.kind === 'system' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#141413] min-h-[320px]">
                <img
                  src={FEATURED_SYSTEM.image}
                  alt={FEATURED_SYSTEM.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="bento-scrim absolute inset-0 flex flex-col justify-end p-6 sm:p-8 text-[#eaeae6]">
                  <span className="text-[12px] text-[#eaeae6]/75">{FEATURED_SYSTEM.status}</span>
                  <span className="font-display text-3xl sm:text-4xl mt-1">
                    {FEATURED_SYSTEM.pillars[fluxPillarIdx].title}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                <p className="text-lg leading-[1.55] text-[#111110]">
                  {FEATURED_SYSTEM.summary}
                </p>

                <div className="flex flex-col gap-3">
                  {FEATURED_SYSTEM.pillars.map((pillar, idx) => {
                    const active = idx === fluxPillarIdx;
                    return (
                      <button
                        key={pillar.title}
                        type="button"
                        onClick={() => setFluxPillarIdx(idx)}
                        className={`p-5 rounded-2xl border text-left transition-colors ${
                          active
                            ? 'bg-[#141413] text-[#eaeae6] border-[#141413]'
                            : 'bg-[#eaeae6] text-[#111110] border-[#111110]/12 hover:border-[#111110]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-2xl">{pillar.title}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="w-2.5 h-2.5 bg-[#ff3b1f] shrink-0"
                            />
                          )}
                        </div>
                        <p
                          className={`text-sm mt-2 leading-[1.55] ${
                            active ? 'text-[#eaeae6]/78' : 'text-[#55554f]'
                          }`}
                        >
                          {pillar.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#111110]/12">
                  {FEATURED_SYSTEM.tools.map((toolId) => {
                    const tool = TOOLS_BY_ID[toolId];
                    if (!tool) return null;
                    return (
                      <span
                        key={toolId}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#111110]/85"
                      >
                        <ToolIcon id={toolId} className="w-4 h-4" />
                        <span>{tool.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 4. EXPERIENCE JOURNEY VIEW */}
          {target.kind === 'experience' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...EXPERIENCE_JOURNEY].reverse().map((role) => {
                const isCurrent = role.period === 'Present';
                return (
                  <article
                    key={role.id}
                    className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 border ${
                      isCurrent
                        ? 'bg-[#141413] text-[#eaeae6] border-[#141413]'
                        : 'bg-[#eaeae6] text-[#111110] border-[#111110]/12'
                    }`}
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`text-[13px] font-medium ${
                            isCurrent ? 'text-[#ff3b1f]' : 'text-[#55554f]'
                          }`}
                        >
                          {role.period}
                        </span>
                        {role.url ? (
                          <a
                            href={role.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-[13px] hover:text-[#ff3b1f] transition-colors ${
                              isCurrent ? 'text-[#eaeae6]/80' : 'text-[#55554f]'
                            }`}
                          >
                            <span>{role.company}</span>
                            <FiArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span
                            className={`text-[13px] ${
                              isCurrent ? 'text-[#eaeae6]/80' : 'text-[#55554f]'
                            }`}
                          >
                            {role.company}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-3xl leading-[1.02]">{role.role}</h3>
                      <p
                        className={`text-[15px] leading-[1.58] ${
                          isCurrent ? 'text-[#eaeae6]/78' : 'text-[#55554f]'
                        }`}
                      >
                        {role.summary}
                      </p>

                      <ul
                        className={`text-[14px] leading-[1.55] flex flex-col gap-1.5 pt-2 ${
                          isCurrent ? 'text-[#eaeae6]/72' : 'text-[#55554f]'
                        }`}
                      >
                        {role.highlights.map((line) => (
                          <li key={line}>• {line}</li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className={`pt-4 border-t flex flex-wrap items-center gap-x-4 gap-y-2 ${
                        isCurrent ? 'border-white/12' : 'border-[#111110]/12'
                      }`}
                    >
                      {role.tools.map((toolId) => {
                        const tool = TOOLS_BY_ID[toolId];
                        if (!tool) return null;
                        return (
                          <span
                            key={toolId}
                            className="inline-flex items-center gap-1.5 text-[12px]"
                          >
                            <ToolIcon id={toolId} className="w-3.5 h-3.5" />
                            <span>{tool.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* 5. CATEGORIZED TOOLS & SOFTWARE MATRIX */}
          {target.kind === 'stack' && (
            <div className="flex flex-col gap-8">
              {TOOL_CATEGORIES.map((category) => {
                const categoryTools = TOOLS.filter((t) => t.category === category);
                return (
                  <section
                    key={category}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 pt-6 first:pt-0 border-t first:border-t-0 border-[#111110]/12"
                  >
                    <h3 className="md:col-span-3 font-display text-2xl text-[#111110]">
                      {category}
                    </h3>
                    <div className="md:col-span-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {categoryTools.map((tool) => (
                        <div
                          key={tool.id}
                          className="rounded-xl bg-[#eaeae6] border border-[#111110]/10 px-4 py-3.5 flex items-center gap-3"
                        >
                          <ToolIcon id={tool.id} className="w-5 h-5 shrink-0 text-[#111110]" />
                          <span className="text-[14px] font-medium text-[#111110]">
                            {tool.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* 6. CONTACT & CHANNELS VIEW */}
          {target.kind === 'contact' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 rounded-2xl bg-[#141413] text-[#eaeae6] p-8 sm:p-10 flex flex-col justify-between gap-8">
                <div className="flex flex-col gap-4">
                  <span className="text-[13px] text-[#eaeae6]/60">Direct Contact</span>
                  <h3 className="font-display text-4xl sm:text-6xl leading-[0.98] max-w-[16ch]">
                    Let&apos;s build something clear and lasting.
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-2 rounded-md bg-[#ff3b1f] text-[#eaeae6] px-5 py-3 text-sm font-medium hover:bg-[#eaeae6] hover:text-[#111110] transition-colors whitespace-nowrap"
                  >
                    <FiMail className="w-4 h-4" />
                    <span>{PROFILE.email}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-md border border-white/20 text-[#eaeae6] px-4 py-3 text-sm font-medium hover:border-[#ff3b1f] transition-colors whitespace-nowrap"
                  >
                    {copiedEmail ? (
                      <>
                        <FiCheck className="w-4 h-4 text-[#ff3b1f]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <FiCopy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'GitHub', href: PROFILE.githubUrl, icon: <FaGithub className="w-5 h-5" /> },
                    { label: 'LinkedIn', href: PROFILE.linkedinUrl, icon: <FaLinkedinIn className="w-5 h-5" /> },
                    { label: 'X / Twitter', href: 'https://twitter.com/jagadeeshodayar', icon: <SiX className="w-4 h-4" /> },
                    { label: 'Instagram', href: 'https://instagram.com/jagadeeshwaran.insta', icon: <FaInstagram className="w-5 h-5" /> },
                  ].map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-[#eaeae6] border border-[#111110]/12 px-5 py-4 flex items-center justify-between gap-3 text-[#111110] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition-colors"
                    >
                      <span className="inline-flex items-center gap-3 font-medium">
                        {social.icon}
                        <span>{social.label}</span>
                      </span>
                      <FiArrowUpRight className="w-4 h-4" />
                    </a>
                  ))}
                </div>

                <a
                  href={PROFILE.resumePath}
                  download="Jagadeeshwaran_Resume.pdf"
                  className="rounded-xl bg-[#111110] text-[#eaeae6] px-5 py-4 flex items-center justify-center gap-2 text-sm font-medium hover:bg-[#ff3b1f] transition-colors"
                >
                  <BiDownload className="w-4 h-4" />
                  <span>Download Resume PDF</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpandedFrameOverlay;
