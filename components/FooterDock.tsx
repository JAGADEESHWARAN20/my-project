import React, { useState } from 'react';
import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa';
import { SiX } from 'react-icons/si';
import { BiDownload } from 'react-icons/bi';
import { FiBriefcase, FiGrid, FiHome, FiMail } from 'react-icons/fi';
import { PROFILE } from '../lib/portfolioData';
import { computeDockScale } from '../lib/geometry';
import { useSiteTransition } from './TransitionProvider';

interface DockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  external?: boolean;
  download?: string;
  accentBg: string;
  accentText: string;
  isInternal?: boolean;
}

export const FooterDock: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { navigateWithCurtain } = useSiteTransition();

  const items: DockItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <FiHome className="w-5 h-5" />,
      href: '#top',
      accentBg: 'bg-[#111110]',
      accentText: 'text-[#eaeae6]',
      isInternal: true,
    },
    {
      id: 'work',
      label: 'Work',
      icon: <FiGrid className="w-5 h-5" />,
      href: '#work',
      accentBg: 'bg-[#1f1f1d]',
      accentText: 'text-[#eaeae6]',
      isInternal: true,
    },
    {
      id: 'experience',
      label: 'Experience',
      icon: <FiBriefcase className="w-5 h-5" />,
      href: '#experience',
      accentBg: 'bg-[#2a2a27]',
      accentText: 'text-[#eaeae6]',
      isInternal: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      icon: <FaGithub className="w-5 h-5" />,
      href: PROFILE.githubUrl,
      external: true,
      accentBg: 'bg-[#111110]',
      accentText: 'text-[#eaeae6]',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      icon: <FaLinkedinIn className="w-5 h-5" />,
      href: PROFILE.linkedinUrl,
      external: true,
      accentBg: 'bg-[#0A66C2]',
      accentText: 'text-white',
    },
    {
      id: 'x',
      label: 'X / Twitter',
      icon: <SiX className="w-4 h-4" />,
      href: 'https://twitter.com/jagadeeshodayar',
      external: true,
      accentBg: 'bg-[#141413]',
      accentText: 'text-[#eaeae6]',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      icon: <FaInstagram className="w-5 h-5" />,
      href: 'https://instagram.com/jagadeeshwaran.insta',
      external: true,
      accentBg: 'bg-[#D62976]',
      accentText: 'text-white',
    },
    {
      id: 'email',
      label: 'Email',
      icon: <FiMail className="w-5 h-5" />,
      href: `mailto:${PROFILE.email}`,
      accentBg: 'bg-[#ff3b1f]',
      accentText: 'text-white',
    },
    {
      id: 'resume',
      label: 'Resume PDF',
      icon: <BiDownload className="w-5 h-5" />,
      href: PROFILE.resumePath,
      download: 'Jagadeeshwaran_Resume.pdf',
      accentBg: 'bg-[#eaeae6] border border-[#111110]/20',
      accentText: 'text-[#111110]',
    },
  ];

  return (
    <div className="w-full flex justify-center pt-12 pb-6 px-4">
      <div className="min-h-[76px] flex items-end justify-center max-w-full">
        <nav
          aria-label="Quick links dock"
          onMouseLeave={() => setHoveredIdx(null)}
          className="dock-surface rounded-2xl px-3 sm:px-4 h-[68px] flex items-end pb-2.5 gap-2 sm:gap-2.5 max-w-full overflow-x-auto sm:overflow-visible no-scrollbar"
        >
          {items.map((item, idx) => {
            const scale = computeDockScale(hoveredIdx, idx, 1.38, 2.2);
            const sizePx = Math.round(46 * scale);
            const isDividerAfter = idx === 2 || idx === 6;

            return (
              <React.Fragment key={item.id}>
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  download={item.download}
                  aria-label={item.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  onClick={(e) => {
                    if (item.isInternal) {
                      e.preventDefault();
                      navigateWithCurtain(item.href, item.label);
                    }
                  }}
                  style={{
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                  }}
                  className="group relative flex items-center justify-center shrink-0 transition-[width,height] duration-150 ease-out"
                >
                  {/* Crisp tooltip appearing unclipped above magnified icon */}
                  <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-30 px-2.5 py-1 rounded-md bg-[#111110] text-[#eaeae6] text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-md border border-white/10">
                    {item.label}
                  </span>

                  <span
                    className={`dock-item-shadow w-full h-full rounded-xl flex items-center justify-center ${item.accentBg} ${item.accentText}`}
                  >
                    <span
                      style={{ transform: `scale(${Math.min(1.28, 0.96 + (scale - 1) * 0.8)})` }}
                      className="inline-flex items-center justify-center transition-transform duration-150 ease-out"
                    >
                      {item.icon}
                    </span>
                  </span>
                </a>

                {isDividerAfter && (
                  <span
                    aria-hidden="true"
                    className="hidden sm:block w-[1px] h-8 bg-[#111110]/16 mx-1 mb-1.5 shrink-0"
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default FooterDock;
