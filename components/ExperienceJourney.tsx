import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { FiArrowUpRight } from 'react-icons/fi';
import { EXPERIENCE_JOURNEY, TOOLS_BY_ID } from '../lib/portfolioData';
import { buildCubicBezierPath, formatCoord } from '../lib/geometry';
import { ToolIcon } from './ToolIcon';

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_VB = { w: 1000, h: 240 };

export const ExperienceJourney: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const totalLengthRef = useRef<number>(1000);
  const [activeIndex, setActiveIndex] = useState(EXPERIENCE_JOURNEY.length - 1);

  const waypoints = useMemo(
    () =>
      EXPERIENCE_JOURNEY.map((item) => ({
        x: (item.coords.x / 100) * TIMELINE_VB.w,
        y: (item.coords.y / 100) * TIMELINE_VB.h,
      })),
    [],
  );

  const fullTrackD = useMemo(() => {
    if (waypoints.length === 0) return '';
    let d = `M ${waypoints[0].x.toFixed(2)} ${waypoints[0].y.toFixed(2)}`;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const seg = buildCubicBezierPath(waypoints[i], waypoints[i + 1], 0.16);
      // Strip leading M command to join cleanly into one continuous SVG trajectory
      d += ' ' + seg.replace(/^M\s+[\d.]+\s+[\d.]+\s+/, '');
    }
    return d;
  }, [waypoints]);

  useEffect(() => {
    const section = sectionRef.current;
    const progressPath = progressPathRef.current;
    if (!section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setActiveIndex(EXPERIENCE_JOURNEY.length - 1);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        let totalLength = 1000;
        if (progressPath) {
          totalLength = progressPath.getTotalLength();
          totalLengthRef.current = totalLength;
          gsap.set(progressPath, {
            strokeDasharray: totalLength,
            strokeDashoffset: 0,
          });
        }

        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=165%',
          pin: true,
          scrub: 0.45,
          onUpdate: (self) => {
            if (progressPath) {
              gsap.set(progressPath, {
                strokeDashoffset: totalLength * (1 - self.progress),
              });
            }
            const idx = Math.min(
              EXPERIENCE_JOURNEY.length - 1,
              Math.floor(self.progress * EXPERIENCE_JOURNEY.length),
            );
            setActiveIndex(idx);
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const selectStep = (idx: number) => {
    setActiveIndex(idx);
    const path = progressPathRef.current;
    if (path && totalLengthRef.current > 0) {
      const ratio =
        EXPERIENCE_JOURNEY.length > 1
          ? idx / (EXPERIENCE_JOURNEY.length - 1)
          : 1;
      gsap.to(path, {
        strokeDashoffset: totalLengthRef.current * (1 - ratio),
        duration: 0.42,
        ease: 'power3.out',
      });
    }
  };

  const current = EXPERIENCE_JOURNEY[activeIndex];

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full min-h-[100svh] bg-[#eaeae6] text-[#111110] border-t border-[#111110]/12 drafting-grid flex items-center pt-24 pb-20 lg:pt-24 lg:pb-12"
    >
      <div className="max-w-[1440px] w-full mx-auto px-6 sm:px-10 flex flex-col gap-10 lg:gap-12">
        {/* Chapter heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="font-coord text-[11px] uppercase tracking-[0.16em] text-[#55554f]">
              04 / Career Trajectory
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.95] text-[#111110]">
              Experience Journey
            </h2>
          </div>

          <span className="font-coord text-[12px] text-[#55554f]">
            {current.index} / 04 · {current.period}
          </span>
        </div>

        {/* Plotted coordinate timeline map */}
        <div className="relative hidden md:block h-[230px] lg:h-[250px] rounded-2xl bg-[#f4f4f0] border border-[#111110]/14 px-4 overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute top-3.5 left-3.5 crosshair text-[#111110]/30"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3.5 right-3.5 crosshair text-[#111110]/30"
          />

          <svg
            viewBox={`0 0 ${TIMELINE_VB.w} ${TIMELINE_VB.h}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Base dashed trajectory */}
            <path
              d={fullTrackD}
              fill="none"
              stroke="rgba(17,17,16,0.22)"
              strokeWidth="1.4"
              strokeDasharray="5 6"
            />
            {/* Scroll-scrubbed vermilion path */}
            <path
              ref={progressPathRef}
              d={fullTrackD}
              fill="none"
              stroke="#ff3b1f"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>

          {EXPERIENCE_JOURNEY.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isReached = idx <= activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectStep(idx)}
                style={{
                  left: `${item.coords.x}%`,
                  top: `${item.coords.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                aria-pressed={isActive}
                className="absolute z-10 flex flex-col items-center gap-2 group"
              >
                <span
                  className={`w-9 h-9 rounded-full border font-coord text-[11px] flex items-center justify-center transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#ff3b1f] border-[#ff3b1f] text-[#eaeae6] scale-110'
                      : isReached
                      ? 'bg-[#111110] border-[#111110] text-[#eaeae6]'
                      : 'bg-[#eaeae6] border-[#111110]/35 text-[#111110] group-hover:border-[#ff3b1f]'
                  }`}
                >
                  {item.index}
                </span>
                <span
                  className={`font-coord text-[10px] px-2 py-0.5 rounded-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#111110] text-[#eaeae6]'
                      : 'text-[#55554f] group-hover:text-[#111110]'
                  }`}
                >
                  {item.stage}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active role editorial dossier (Inverted cutaway contrast on desktop) */}
        <div className="cutaway-panel rounded-2xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="flex items-center gap-3 font-coord text-[11px] text-[#eaeae6]/60">
              <span>{current.period}</span>
              <span>·</span>
              <span>
                x:{formatCoord(current.coords.x * 10)} y:
                {formatCoord(current.coords.y * 2.4)}
              </span>
            </div>

            {current.url ? (
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#eaeae6] hover:text-[#ff3b1f] transition-colors text-[16px] font-medium"
              >
                <span>{current.company}</span>
                <FiArrowUpRight className="w-4 h-4 shrink-0" />
              </a>
            ) : (
              <p className="text-[16px] font-medium text-[#eaeae6]">
                {current.company}
              </p>
            )}

            <div className="pt-4 flex flex-wrap gap-2">
              {EXPERIENCE_JOURNEY.map((step, idx) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => selectStep(idx)}
                  className={`px-2.5 py-1 rounded-sm font-coord text-[11px] transition-colors border ${
                    idx === activeIndex
                      ? 'bg-[#ff3b1f] border-[#ff3b1f] text-[#eaeae6]'
                      : 'border-white/15 text-[#eaeae6]/60 hover:text-[#eaeae6]'
                  }`}
                >
                  {step.index}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-5">
            <div>
              <h3 className="font-display text-3xl sm:text-5xl text-[#eaeae6] leading-[0.98]">
                {current.role}
              </h3>
              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#eaeae6]/78 mt-3 max-w-[62ch]">
                {current.summary}
              </p>
            </div>

            <ul className="border-t border-white/12 pt-4 flex flex-col gap-2.5 text-[14px] text-[#eaeae6]/78">
              {current.highlights.map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <span className="font-coord text-[11px] text-[#ff3b1f] pt-1">
                    —
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-white/12 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {current.tools.map((toolId) => {
                const tool = TOOLS_BY_ID[toolId];
                if (!tool) return null;
                return (
                  <span
                    key={toolId}
                    className="inline-flex items-center gap-2 text-[12px] text-[#eaeae6]/80"
                  >
                    <ToolIcon id={toolId} className="w-3.5 h-3.5" />
                    <span>{tool.name}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceJourney;
