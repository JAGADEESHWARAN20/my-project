'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BiDownload } from 'react-icons/bi';
import { FiMenu, FiX, FiArrowUpRight } from 'react-icons/fi';
import { PROFILE } from '../../lib/portfolioData';

export type NavSectionKey = 'work' | 'experience' | 'stack' | 'contact';

interface BentoHeaderProps {
  introPhase: 'loading' | 'sliding' | 'centering' | 'docking' | 'ready';
  activeNav: NavSectionKey | null;
  onOpenSection: (section: NavSectionKey) => void;
  onResetHome: () => void;
  isRadialOpen: boolean;
  setIsRadialOpen: (open: boolean) => void;
}

const NAV_ITEMS: Array<{ key: NavSectionKey; label: string }> = [
  { key: 'work', label: 'Work' },
  { key: 'experience', label: 'Experience' },
  { key: 'stack', label: 'Stack' },
  { key: 'contact', label: 'Contact' },
];

export const BentoHeader: React.FC<BentoHeaderProps> = ({
  introPhase,
  activeNav,
  onOpenSection,
  onResetHome,
  isRadialOpen,
  setIsRadialOpen,
}) => {
  const brandRef = useRef<HTMLButtonElement>(null);
  const radialOverlayRef = useRef<HTMLDivElement>(null);
  const radialItemsRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Close radial mobile menu on Escape
  useEffect(() => {
    if (!isRadialOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsRadialOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRadialOpen, setIsRadialOpen]);

  // Animate circular radial clip-path reveal + staggered items one by one
  useEffect(() => {
    const overlay = radialOverlayRef.current;
    const itemsWrap = radialItemsRef.current;
    if (!overlay || !itemsWrap) return;

    const btn = menuBtnRef.current;
    const originX = btn
      ? Math.round(btn.getBoundingClientRect().left + btn.getBoundingClientRect().width / 2)
      : window.innerWidth - 36;
    const originY = btn
      ? Math.round(btn.getBoundingClientRect().top + btn.getBoundingClientRect().height / 2)
      : 32;

    const children = itemsWrap.querySelectorAll('[data-radial-item]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isRadialOpen) {
      overlay.style.pointerEvents = 'auto';
      if (reduced) {
        gsap.set(overlay, { clipPath: `circle(150% at ${originX}px ${originY}px)`, opacity: 1 });
        gsap.set(children, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        overlay,
        { clipPath: `circle(0px at ${originX}px ${originY}px)`, opacity: 1 },
        {
          clipPath: `circle(155% at ${originX}px ${originY}px)`,
          duration: 0.56,
          ease: 'power3.inOut',
        },
      );
      gsap.fromTo(
        children,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.08,
          delay: 0.22,
          ease: 'power3.out',
        },
      );
    } else {
      if (reduced) {
        gsap.set(overlay, { clipPath: `circle(0px at ${originX}px ${originY}px)`, opacity: 0 });
        overlay.style.pointerEvents = 'none';
        return;
      }
      gsap.to(children, {
        opacity: 0,
        y: 12,
        duration: 0.16,
        stagger: 0.03,
        ease: 'power2.in',
      });
      gsap.to(overlay, {
        clipPath: `circle(0px at ${originX}px ${originY}px)`,
        duration: 0.42,
        delay: 0.08,
        ease: 'power3.inOut',
        onComplete: () => {
          overlay.style.pointerEvents = 'none';
        },
      });
    }
  }, [isRadialOpen]);

  const showNav = introPhase === 'docking' || introPhase === 'ready';

  return (
    <>
      <header
        className={`relative w-full h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 shrink-0 ${
          isRadialOpen ? 'z-[80]' : 'z-40'
        }`}
      >
        {/* Zone 1: Single-element brand wordmark (revealed seamlessly when morph lands) */}
        <button
          ref={brandRef}
          data-brand-anchor
          type="button"
          onClick={onResetHome}
          className={`font-display text-xl sm:text-[22px] tracking-[0.015em] text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap shrink-0 ${
            introPhase === 'ready' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {PROFILE.name}
        </button>

        {/* Zone 2 + Zone 3 on Desktop: Right-hand nav + Resume CTA */}
        <div
          className={`hidden md:flex items-center gap-7 lg:gap-8 shrink-0 transition-all duration-500 ease-out ${
            showNav ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <nav aria-label="Primary navigation" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onOpenSection(item.key)}
                  className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-[#ff3b1f]' : 'text-[#55554f] hover:text-[#111110]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#ff3b1f] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <a
            href={PROFILE.resumePath}
            download="Jagadeeshwaran_Resume.pdf"
            className="inline-flex items-center gap-2 rounded-md bg-[#111110] text-[#eaeae6] px-4 py-2 text-[12px] font-medium hover:bg-[#ff3b1f] transition-colors whitespace-nowrap shrink-0"
          >
            <BiDownload className="w-3.5 h-3.5 shrink-0" />
            <span>Resume</span>
          </a>
        </div>

        {/* Mobile Top-Right Menu Trigger */}
        <button
          ref={menuBtnRef}
          type="button"
          onClick={() => setIsRadialOpen(!isRadialOpen)}
          aria-expanded={isRadialOpen}
          aria-label={isRadialOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`md:hidden relative z-[80] w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 ${
            isRadialOpen
              ? 'bg-[#ff3b1f] text-[#eaeae6]'
              : 'bg-[#111110] text-[#eaeae6] hover:bg-[#ff3b1f]'
          } ${showNav ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
        >
          {isRadialOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Radial Circular Reveal Navigation Overlay */}
      <div
        ref={radialOverlayRef}
        aria-hidden={!isRadialOpen}
        style={{
          clipPath: 'circle(0px at calc(100% - 38px) 32px)',
          pointerEvents: 'none',
          opacity: 0,
        }}
        className="md:hidden fixed inset-0 z-[70] bg-[#141413] text-[#eaeae6] flex flex-col justify-between p-8 pt-24 pb-12"
      >
        <div ref={radialItemsRef} className="flex flex-col items-start gap-4 my-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              data-radial-item
              onClick={() => {
                setIsRadialOpen(false);
                onOpenSection(item.key);
              }}
              className="group font-display text-5xl leading-[1.06] text-[#eaeae6] hover:text-[#ff3b1f] transition-colors flex items-center gap-3"
            >
              <span>{item.label}</span>
              <FiArrowUpRight className="w-7 h-7 opacity-40 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}

          <div data-radial-item className="pt-6">
            <a
              href={PROFILE.resumePath}
              download="Jagadeeshwaran_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-md bg-[#ff3b1f] text-[#eaeae6] px-6 py-3 text-sm font-medium hover:bg-[#eaeae6] hover:text-[#111110] transition-colors whitespace-nowrap"
            >
              <BiDownload className="w-4 h-4" />
              <span>Download Resume</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-sm text-[#eaeae6]/60">
          <a href={`mailto:${PROFILE.email}`} className="hover:text-[#ff3b1f] transition-colors w-fit">
            {PROFILE.email}
          </a>
          <span>{PROFILE.company}</span>
        </div>
      </div>
    </>
  );
};

export default BentoHeader;
