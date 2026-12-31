'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createSwapy, type Swapy } from 'swapy';
import {
  FiArrowUpRight,
  FiMail,
  FiMove,
  FiRotateCcw,
} from 'react-icons/fi';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { SiX } from 'react-icons/si';
import {
  FEATURED_SYSTEM,
  PROFILE,
} from '../../lib/portfolioData';
import {
  sanitizeSlotOrder,
  shouldSkipIntro,
  type RectLike,
} from '../../lib/bentoUtils';
import { IntroPreloader } from './IntroPreloader';
import { BentoHeader, type NavSectionKey } from './BentoHeader';
import { ToolsMarquee } from './ToolsMarquee';
import { ExperienceBentoCard } from './ExperienceBentoCard';
import { ProjectsFolderCard } from './ProjectsFolderCard';
import {
  ExpandedFrameOverlay,
  type ExpandedTarget,
} from './ExpandedFrameOverlay';

const STORAGE_KEY = 'jagadeesh_bento_slot_order_v3';

const DEFAULT_SLOTS: Record<string, string> = {
  'slot-identity': 'identity',
  'slot-projects': 'projects-folder',
};

const SLOT_CLASSNAMES: Record<string, string> = {
  'slot-identity': 'sm:col-span-2 lg:col-span-6 min-h-[280px] lg:min-h-0',
  'slot-projects': 'sm:col-span-2 lg:col-span-6 min-h-[280px] lg:min-h-0',
};

const SLOT_ORDER_KEYS = Object.keys(DEFAULT_SLOTS);

interface SafeCoverProps {
  src: string;
  alt: string;
  className?: string;
  darkFallback?: boolean;
}

const SafeCover: React.FC<SafeCoverProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  darkFallback = true,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full ${
          darkFallback
            ? 'bg-gradient-to-br from-[#232321] to-[#141413]'
            : 'bg-gradient-to-br from-[#e4e4df] to-[#d5d5ce]'
        }`}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const SwapyBentoPortfolio: React.FC = () => {
  const [introPhase, setIntroPhase] = useState<
    'loading' | 'sliding' | 'centering' | 'docking' | 'ready'
  >('loading');
  const [initialSlotOrder, setInitialSlotOrder] =
    useState<Record<string, string>>(DEFAULT_SLOTS);
  const [gridKey, setGridKey] = useState(0);
  const [isCustomOrder, setIsCustomOrder] = useState(false);
  const [isArrangeMode, setIsArrangeMode] = useState(false);
  const [expanded, setExpanded] = useState<{
    target: ExpandedTarget;
    originRect: RectLike | null;
  } | null>(null);
  const [isRadialOpen, setIsRadialOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const swapyRef = useRef<Swapy | null>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const morphContainerRef = useRef<HTMLDivElement>(null);

  // Skip preloader/intro when ?autostart=1 or prefers-reduced-motion
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldSkipIntro(window.location.search, reduced)) {
      setIntroPhase('ready');
    }
  }, []);

  // Restore saved Swapy tile arrangement once on mount safely from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const restored = sanitizeSlotOrder(parsed, DEFAULT_SLOTS);
      const changed = SLOT_ORDER_KEYS.some((k) => restored[k] !== DEFAULT_SLOTS[k]);
      if (changed) {
        setInitialSlotOrder(restored);
        setIsCustomOrder(true);
        setGridKey((k) => k + 1);
      }
    } catch {
      // Ignore corrupt storage silently and keep canonical default order
    }
  }, []);

  // Persist custom slot order
  const persistOrder = useCallback((next: Record<string, string>) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  // Choreograph centered name reveal STRICTLY AFTER counter ends & preloader slides up,
  // then smoothly glide directly onto the real [data-brand-anchor] slot in the header.
  const runNameMorph = useCallback(() => {
    const node = heroNameRef.current;
    if (!node) {
      setIntroPhase('ready');
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      node,
      { opacity: 0, y: 20, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.56, ease: 'power3.out' },
    )
      .to({}, { duration: 0.52 })
      .add(() => {
        setIntroPhase('docking');
        const anchor = document.querySelector<HTMLElement>('[data-brand-anchor]');
        const currentRect = node.getBoundingClientRect();
        const anchorRect = anchor?.getBoundingClientRect();
        const targetX = anchorRect
          ? anchorRect.left
          : window.innerWidth >= 1024
          ? 32
          : window.innerWidth >= 640
          ? 24
          : 16;
        const targetY = anchorRect ? anchorRect.top : 20;
        const scale = anchorRect
          ? Math.max(0.24, Math.min(0.65, anchorRect.height / Math.max(24, currentRect.height)))
          : Math.max(0.28, Math.min(0.6, 22 / Math.max(24, currentRect.height)));
        const dx = targetX - currentRect.left;
        const dy = targetY - currentRect.top;

        gsap.to(node, {
          x: dx,
          y: dy,
          scale,
          transformOrigin: 'top left',
          duration: 0.72,
          ease: 'power4.inOut',
          onComplete: () => {
            setIntroPhase('ready');
          },
        });
      });
  }, []);

  const handleSlideStart = useCallback(() => {
    setIntroPhase('sliding');
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setIntroPhase('centering');
    window.requestAnimationFrame(runNameMorph);
  }, [runNameMorph]);

  // Gentle staggered entrance ripple for Bento cards when nav docks
  useEffect(() => {
    if (introPhase !== 'docking') return;
    const grid = gridRef.current;
    if (!grid) return;
    const tiles = grid.querySelectorAll('[data-bento-reveal]');
    gsap.fromTo(
      tiles,
      { opacity: 0, y: 18, scale: 0.975 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.045,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
    );
  }, [introPhase]);

  // Initialize Swapy letting it animate real DOM nodes cleanly (zero React reconciliation clashes)
  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;

    const instance = createSwapy(container, {
      animation: 'spring',
      enabled: false,
      swapMode: 'drop',
      manualSwap: false,
    });

    instance.onSwapEnd((event) => {
      if (!event.hasChanged) return;
      const next = sanitizeSlotOrder(event.slotItemMap.asObject, DEFAULT_SLOTS);
      const changed = SLOT_ORDER_KEYS.some((k) => next[k] !== DEFAULT_SLOTS[k]);
      setIsCustomOrder(changed);
      persistOrder(next);
    });

    swapyRef.current = instance;

    return () => {
      instance.destroy();
      swapyRef.current = null;
    };
  }, [gridKey, persistOrder]);

  // Sync Swapy enabled toggle with Arrange mode state (and after grid resets)
  useEffect(() => {
    swapyRef.current?.enable(isArrangeMode);
  }, [isArrangeMode, gridKey]);

  const handleResetLayout = () => {
    setInitialSlotOrder({ ...DEFAULT_SLOTS });
    setIsCustomOrder(false);
    setGridKey((k) => k + 1);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const openFromRect = useCallback(
    (target: ExpandedTarget, rect: RectLike | null) => {
      if (isArrangeMode) return;
      setExpanded({ target, originRect: rect });
    },
    [isArrangeMode],
  );

  const handleOpenNavSection = useCallback((section: NavSectionKey) => {
    setIsArrangeMode(false);
    setExpanded({ target: { kind: section }, originRect: null });
  }, []);

  const activeNavKey: NavSectionKey | null = expanded
    ? expanded.target.kind === 'project' || expanded.target.kind === 'work'
      ? 'work'
      : expanded.target.kind === 'experience'
      ? 'experience'
      : expanded.target.kind === 'stack'
      ? 'stack'
      : expanded.target.kind === 'contact'
      ? 'contact'
      : null
    : null;

  // Render content for swappable top-row Bento cards
  const renderSwapyItem = (itemId: string) => {
    // 1. Identity & Bio Tile
    if (itemId === 'identity') {
      return (
        <button
          type="button"
          onClick={(e) =>
            openFromRect({ kind: 'experience' }, e.currentTarget.getBoundingClientRect())
          }
          className="bento-tile group relative w-full h-full rounded-2xl overflow-hidden text-left flex flex-col justify-between"
        >
          <div className="absolute inset-0">
            <SafeCover
              src={PROFILE.identityCover}
              alt={PROFILE.identityCoverAlt}
              darkFallback={false}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
            />
            <div className="bento-scrim-light absolute inset-0" />
          </div>

          <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#111110]/75">
              {PROFILE.company}
            </span>
            {isArrangeMode ? (
              <FiMove className="w-4 h-4 text-[#ff3b1f] shrink-0" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-[#111110]/8 flex items-center justify-center text-[#111110] group-hover:bg-[#ff3b1f] group-hover:text-[#eaeae6] transition-colors shrink-0">
                <FiArrowUpRight className="w-4 h-4" />
              </span>
            )}
          </div>

          <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-2.5 max-w-[44ch]">
            <h2 className="font-display text-3xl sm:text-[42px] leading-[0.98] text-[#111110] tracking-[0.008em]">
              {PROFILE.roleLine}
            </h2>
            <p className="text-[13.5px] sm:text-[14.5px] leading-[1.48] text-[#111110]/80">
              {PROFILE.thesis}
            </p>
          </div>
        </button>
      );
    }

    // 2. Consolidated Projects Folder Tile (all 6 projects live inside)
    if (itemId === 'projects-folder') {
      return (
        <ProjectsFolderCard
          isArrangeMode={isArrangeMode}
          onOpenFolder={(rect) => openFromRect({ kind: 'work' }, rect)}
        />
      );
    }

    return null;
  };

  return (
    <div className="relative min-h-[100svh] lg:h-[100svh] lg:overflow-hidden w-full bg-[#eaeae6] text-[#111110] drafting-grid flex flex-col">
      {/* 1. Pure minimal slide-up preloader (ring + bottom-right % only) */}
      {(introPhase === 'loading' || introPhase === 'sliding') && (
        <IntroPreloader
          onSlideStart={handleSlideStart}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* 2. Choreographed center name → smoothly morphs into top-left header lockup */}
      {(introPhase === 'centering' || introPhase === 'docking') && (
        <div
          ref={morphContainerRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center"
        >
          <h1
            ref={heroNameRef}
            className="font-display text-[#111110] leading-none whitespace-nowrap will-change-transform"
            style={{ fontSize: 'clamp(2.8rem, 8.2vw, 6.2rem)', opacity: 0 }}
          >
            {PROFILE.name}
          </h1>
        </div>
      )}

      {/* 3. Persistent single-row header (desktop right nav / mobile radial menu) */}
      <BentoHeader
        introPhase={introPhase}
        activeNav={activeNavKey}
        onOpenSection={handleOpenNavSection}
        onResetHome={() => setExpanded(null)}
        isRadialOpen={isRadialOpen}
        setIsRadialOpen={setIsRadialOpen}
      />

      {/* 4. Single-Viewport Swapy Bento Canvas */}
      <main
        className={`flex-1 min-h-0 px-4 sm:px-6 lg:px-8 pb-5 sm:pb-6 flex flex-col ${
          isArrangeMode ? 'is-arrange-mode' : ''
        }`}
      >
        <div
          key={gridKey}
          ref={gridRef}
          className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[minmax(0,1.32fr)_minmax(0,0.98fr)_minmax(0,0.70fr)] gap-3.5 lg:gap-4"
        >
          {/* Row 1 (12 cols): Swappable Identity (6) & Consolidated Projects Folder (6) */}
          {SLOT_ORDER_KEYS.map((slotId) => (
            <div
              key={slotId}
              data-swapy-slot={slotId}
              data-bento-reveal
              className={`${SLOT_CLASSNAMES[slotId]} rounded-2xl overflow-hidden min-h-0`}
            >
              <div
                data-swapy-item={initialSlotOrder[slotId]}
                className="w-full h-full min-h-0 overflow-hidden"
              >
                {renderSwapyItem(initialSlotOrder[slotId])}
              </div>
            </div>
          ))}

          {/* Row 2 Left (9 cols): Sweeping Methodized Flux Feature Card */}
          <div
            data-bento-reveal
            className="sm:col-span-2 lg:col-span-9 min-h-[240px] lg:min-h-0"
          >
            <button
              type="button"
              onClick={(e) =>
                openFromRect({ kind: 'system' }, e.currentTarget.getBoundingClientRect())
              }
              className="bento-tile-dark group relative w-full h-full rounded-2xl overflow-hidden text-left flex flex-col justify-between"
            >
              <div className="absolute inset-0">
                <SafeCover
                  src={FEATURED_SYSTEM.image}
                  alt={FEATURED_SYSTEM.imageAlt}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                />
                <div className="bento-scrim absolute inset-0" />
              </div>

              <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[12px] text-[#eaeae6]/80">
                  <span>{FEATURED_SYSTEM.eyebrow}</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span className="text-[#ff3b1f] font-medium">
                    {FEATURED_SYSTEM.status}
                  </span>
                </div>

                <span className="w-8 h-8 rounded-lg border border-white/18 bg-black/25 backdrop-blur-sm flex items-center justify-center text-[#eaeae6] group-hover:bg-[#ff3b1f] group-hover:border-[#ff3b1f] transition-colors shrink-0">
                  <FiArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-3xl sm:text-[38px] leading-none text-[#eaeae6]">
                    {FEATURED_SYSTEM.title}
                  </h3>
                  <p className="text-[13px] sm:text-[14px] text-[#eaeae6]/75 mt-1.5">
                    {FEATURED_SYSTEM.subtitle}
                  </p>
                </div>

                <div className="hidden md:flex items-center gap-2.5 text-[12px] text-[#eaeae6]/72 shrink-0 whitespace-nowrap">
                  <span>Composable Primitives</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span>Flux State Flow</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span>Lightweight Runtime</span>
                </div>
              </div>
            </button>
          </div>

          {/* Right Bottom Tall 3:4 Experience Card (cols 10-12, rows 2-3) */}
          <div
            data-bento-reveal
            className="sm:col-span-2 lg:col-span-3 lg:row-span-2 lg:col-start-10 lg:row-start-2 min-h-[420px] lg:min-h-0"
          >
            <ExperienceBentoCard
              disabled={isArrangeMode}
              onOpenFull={(rect) => openFromRect({ kind: 'experience' }, rect)}
            />
          </div>

          {/* Row 3 Left (6 cols): Full-Red Tools & Software Infinite Marquee */}
          <div
            data-bento-reveal
            className="sm:col-span-2 lg:col-span-6 min-h-[144px] lg:min-h-0"
          >
            <ToolsMarquee
              disabled={isArrangeMode}
              onOpenStack={(rect) => openFromRect({ kind: 'stack' }, rect)}
            />
          </div>

          {/* Row 3 Middle (3 cols): Spacious Contact, Socials & Swapy Arrange Control */}
          <div
            data-bento-reveal
            className="sm:col-span-2 lg:col-span-3 min-h-[168px] lg:min-h-0"
          >
            <div className="bento-tile w-full h-full rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) =>
                    openFromRect(
                      { kind: 'contact' },
                      e.currentTarget.getBoundingClientRect(),
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap"
                >
                  <FiMail className="w-4 h-4 shrink-0" />
                  <span>Contact</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsArrangeMode((prev) => !prev)}
                  aria-pressed={isArrangeMode}
                  title="Swap top-row cards"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                    isArrangeMode
                      ? 'bg-[#ff3b1f] text-white'
                      : 'bg-[#111110]/8 text-[#111110] hover:bg-[#111110] hover:text-[#eaeae6]'
                  }`}
                >
                  <FiMove className="w-3 h-3 shrink-0" />
                  <span>{isArrangeMode ? 'Done' : 'Arrange'}</span>
                </button>
              </div>

              <a
                href={`mailto:${PROFILE.email}`}
                title={PROFILE.email}
                className="text-[13px] font-medium text-[#55554f] hover:text-[#ff3b1f] transition-colors truncate"
              >
                {PROFILE.email}
              </a>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#111110]/10">
                <div className="flex items-center gap-2">
                  {[
                    { label: 'GitHub', href: PROFILE.githubUrl, icon: <FaGithub className="w-4 h-4" /> },
                    { label: 'LinkedIn', href: PROFILE.linkedinUrl, icon: <FaLinkedinIn className="w-4 h-4" /> },
                    { label: 'X', href: 'https://twitter.com/jagadeeshodayar', icon: <SiX className="w-3.5 h-3.5" /> },
                    { label: 'Instagram', href: 'https://instagram.com/jagadeeshwaran.insta', icon: <FaInstagram className="w-4 h-4" /> },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="w-8 h-8 rounded-lg bg-[#eaeae6] border border-[#111110]/10 flex items-center justify-center text-[#111110] hover:bg-[#111110] hover:text-[#eaeae6] transition-colors"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>

                {isCustomOrder && (
                  <button
                    type="button"
                    onClick={handleResetLayout}
                    aria-label="Reset card layout"
                    title="Reset layout"
                    className="w-8 h-8 rounded-lg bg-[#111110]/8 text-[#111110] hover:bg-[#111110] hover:text-[#eaeae6] flex items-center justify-center transition-colors shrink-0"
                  >
                    <FiRotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 5. Shared-Element FLIP Expanded Frame Overlay */}
      {expanded && (
        <ExpandedFrameOverlay
          target={expanded.target}
          originRect={expanded.originRect}
          onChangeTarget={(next) =>
            setExpanded((prev) =>
              prev ? { target: next, originRect: prev.originRect } : { target: next, originRect: null },
            )
          }
          onClose={() => setExpanded(null)}
        />
      )}
    </div>
  );
};

export default SwapyBentoPortfolio;
