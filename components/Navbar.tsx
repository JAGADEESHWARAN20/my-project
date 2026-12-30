import React, { useEffect, useState } from 'react';
import { BiDownload } from 'react-icons/bi';
import { PROFILE } from '../lib/portfolioData';
import { useSiteTransition } from './TransitionProvider';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'System', href: '#system' },
  { label: 'Experience', href: '#experience' },
  { label: 'Stack', href: '#stack' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const { navigateWithCurtain } = useSiteTransition();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
        scrolled ? 'nav-frosted' : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            navigateWithCurtain('/?autostart=1', PROFILE.name);
          }}
          className="font-display text-lg sm:text-[21px] text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#55554f]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                navigateWithCurtain(link.href, link.label);
              }}
              className="relative py-1 hover:text-[#111110] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#ff3b1f] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={PROFILE.resumePath}
          download="Jagadeeshwaran_Resume.pdf"
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#111110] text-[#eaeae6] px-4 py-2 text-[12px] font-medium tracking-[0.02em] hover:bg-[#ff3b1f] transition-colors duration-200 whitespace-nowrap shrink-0"
        >
          <BiDownload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Resume</span>
        </a>
      </div>
    </header>
  );
};

export default Navbar;
