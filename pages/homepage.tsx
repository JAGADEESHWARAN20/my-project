import React, { useCallback, useEffect, useState } from 'react';
import { BiDownload } from 'react-icons/bi';
import { FiArrowUpRight } from 'react-icons/fi';
import LoadingScreen from '../components/Loadingscreen';
import { HeroDraftingStage } from '../components/HeroDraftingStage';
import { WorkNodeMap } from '../components/WorkNodeMap';
import { MethodizedFluxChapter } from '../components/MethodizedFluxChapter';
import { ExperienceJourney } from '../components/ExperienceJourney';
import { ToolsLedger } from '../components/ToolsLedger';
import { PROFILE } from '../lib/portfolioData';
import { shouldSkipPreloader } from '../lib/geometry';

const Portfolio: React.FC = () => {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldSkipPreloader(window.location.search, reduced)) {
      setShowLoader(false);
    }
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#eaeae6] text-[#111110]">
      {showLoader && <LoadingScreen onComplete={handleLoaderComplete} />}

      <main className="relative">
        <HeroDraftingStage />
        <WorkNodeMap />
        <MethodizedFluxChapter />
        <ExperienceJourney />
        <ToolsLedger />

        {/* Spacious Editorial Sign-off */}
        <section
          id="contact"
          className="relative w-full bg-[#141413] text-[#eaeae6] py-24 sm:py-32 border-t border-white/10 overflow-hidden"
        >
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
              <div className="lg:col-span-8 flex flex-col gap-6">
                <p className="font-coord text-[11px] uppercase tracking-[0.18em] text-[#eaeae6]/55">
                  06 / Contact
                </p>
                <h2 className="font-display text-5xl sm:text-7xl leading-[0.94] text-[#eaeae6] max-w-[14ch]">
                  Let&apos;s build something clear and lasting.
                </h2>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="group inline-flex items-center gap-3 text-lg sm:text-2xl text-[#eaeae6]/90 hover:text-[#ff3b1f] transition-colors mt-2 w-fit"
                >
                  <span>{PROFILE.email}</span>
                  <FiArrowUpRight className="w-6 h-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>

              <div className="lg:col-span-4 flex flex-col lg:items-end gap-5">
                <a
                  href={PROFILE.resumePath}
                  download="Jagadeeshwaran_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#ff3b1f] text-[#eaeae6] px-5 py-3 text-[13px] font-medium hover:bg-[#eaeae6] hover:text-[#111110] transition-colors w-fit whitespace-nowrap"
                >
                  <BiDownload className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>

                <div className="flex flex-col lg:items-end gap-2 text-[14px] text-[#eaeae6]/68 pt-2">
                  {PROFILE.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#eaeae6] transition-colors"
                    >
                      <span>{social.label}</span>
                      <FiArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#141413] text-[#eaeae6]/50 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-coord text-[11px]">
          <span>© 2026 {PROFILE.name}</span>
          <div className="flex items-center gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#eaeae6] transition-colors"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#eaeae6] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[#eaeae6] transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Portfolio;
