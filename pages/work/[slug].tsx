import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import type { GetStaticPaths, GetStaticProps } from 'next';
import gsap from 'gsap';
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiGithub,
} from 'react-icons/fi';
import {
  PROJECTS,
  TOOLS_BY_ID,
  type ProjectItem,
} from '../../lib/portfolioData';
import { getProjectNeighbors, formatCoord } from '../../lib/geometry';
import { ToolIcon } from '../../components/ToolIcon';
import { useSiteTransition } from '../../components/TransitionProvider';

interface CaseStudyProps {
  project: ProjectItem;
  prevProject: ProjectItem;
  nextProject: ProjectItem;
}

const CookieCaseStudyHero: React.FC = () => (
  <div className="w-full h-full bg-[#141413] flex items-center justify-center p-10 relative overflow-hidden">
    <div className="absolute inset-0 drafting-dots opacity-15" />
    <div className="relative w-full max-w-[420px] rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-lg p-7 flex flex-col gap-5 shadow-2xl">
      <div className="flex items-center justify-between font-coord text-[12px] text-[#eaeae6]/65">
        <span>Cookie Preferences</span>
        <span>Zero Dependencies</span>
      </div>
      <p className="text-[14px] leading-[1.6] text-[#eaeae6]/80">
        Minimal privacy controls designed to drop cleanly into static websites or
        framework-backed products.
      </p>
      <div className="flex items-center gap-3 pt-1">
        <span className="px-4 py-2 rounded-sm bg-[#eaeae6] text-[#111110] text-[12px] font-medium">
          Accept All
        </span>
        <span className="px-4 py-2 rounded-sm border border-white/25 text-[#eaeae6] text-[12px]">
          Decline
        </span>
      </div>
    </div>
  </div>
);

export default function ProjectCaseStudy({
  project,
  prevProject,
  nextProject,
}: CaseStudyProps) {
  const { navigateWithCurtain } = useSiteTransition();
  const rootRef = useRef<HTMLElement>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    window.scrollTo({ top: 0 });
    const el = rootRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-case-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, el);

    return () => ctx.revert();
  }, [project.id]);

  return (
    <>
      <Head>
        <title>{project.title} — Case Study · Jagadeeshwaran</title>
        <meta name="description" content={project.summary} />
      </Head>

      <main
        ref={rootRef}
        className="min-h-screen w-full bg-[#eaeae6] text-[#111110] drafting-grid pt-24 sm:pt-28"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          {/* Breadcrumb return control */}
          <div
            data-case-reveal
            className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#111110]/14"
          >
            <button
              type="button"
              onClick={() => navigateWithCurtain('/?autostart=1#work', 'Project Map')}
              className="group inline-flex items-center gap-2 text-[13px] font-medium text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap"
            >
              <FiArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Project Map</span>
            </button>

            <span className="font-coord text-[11px] text-[#55554f]">
              Node {project.index} / x:{formatCoord(project.nodePos.x * 10)} y:
              {formatCoord(project.nodePos.y * 5.6)}
            </span>
          </div>

          {/* Case study headline & meta strip */}
          <header
            data-case-reveal
            className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
          >
            <div className="lg:col-span-8 flex flex-col gap-4">
              <p className="font-coord text-[11px] uppercase tracking-[0.16em] text-[#ff3b1f]">
                {project.category} · {project.scope}
              </p>
              <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl leading-[0.92] text-[#111110]">
                {project.title}
              </h1>
              <p className="text-[17px] sm:text-[20px] leading-[1.5] text-[#55554f] max-w-[56ch] mt-1">
                {project.summary}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#ff3b1f] text-[#eaeae6] px-5 py-3 text-[13px] font-medium hover:bg-[#111110] transition-colors whitespace-nowrap"
                >
                  <span>Visit Live Site</span>
                  <FiArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#111110] text-[#eaeae6] px-5 py-3 text-[13px] font-medium hover:bg-[#ff3b1f] transition-colors whitespace-nowrap"
                >
                  <FiGithub className="w-4 h-4" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </header>

          {/* Full-bleed inverted obsidian visual viewport */}
          <div
            data-case-reveal
            className="cutaway-panel rounded-2xl overflow-hidden aspect-[16/9] max-h-[620px] w-full relative"
          >
            {project.customPreview === 'cookie-banner' ? (
              <CookieCaseStudyHero />
            ) : !imgError ? (
              <img
                src={project.image}
                alt={project.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#141413] text-[#eaeae6]/60 font-coord text-sm">
                {project.title}
              </div>
            )}
          </div>

          {/* Spec ledger */}
          <div
            data-case-reveal
            className="py-10 sm:py-12 border-b border-[#111110]/14 grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-coord text-[10px] uppercase tracking-[0.14em] text-[#55554f]">
                Role
              </span>
              <span className="text-[15px] font-medium text-[#111110]">
                {project.role}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-coord text-[10px] uppercase tracking-[0.14em] text-[#55554f]">
                Deliverable
              </span>
              <span className="text-[15px] font-medium text-[#111110]">
                {project.deliverable}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-coord text-[10px] uppercase tracking-[0.14em] text-[#55554f]">
                Context
              </span>
              <span className="text-[15px] font-medium text-[#111110]">
                {project.scope}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-coord text-[10px] uppercase tracking-[0.14em] text-[#55554f]">
                Stack
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[#111110]/85 pt-0.5">
                {project.tools.map((toolId) => {
                  const tool = TOOLS_BY_ID[toolId];
                  if (!tool) return null;
                  return (
                    <span
                      key={toolId}
                      title={tool.name}
                      className="inline-flex items-center gap-1.5 text-[13px]"
                    >
                      <ToolIcon id={toolId} className="w-4 h-4" />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial narrative sections */}
          <div
            data-case-reveal
            className="py-16 sm:py-24 divide-y divide-[#111110]/12"
          >
            <div className="pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline">
              <div className="lg:col-span-4 flex items-baseline gap-3">
                <span className="font-coord text-[11px] text-[#ff3b1f]">01</span>
                <h2 className="font-display text-3xl text-[#111110]">Overview</h2>
              </div>
              <p className="lg:col-span-8 text-[17px] leading-[1.68] text-[#111110]/85 max-w-[65ch]">
                {project.overview}
              </p>
            </div>

            <div className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline">
              <div className="lg:col-span-4 flex items-baseline gap-3">
                <span className="font-coord text-[11px] text-[#ff3b1f]">02</span>
                <h2 className="font-display text-3xl text-[#111110]">
                  Architecture
                </h2>
              </div>
              <div className="lg:col-span-8 flex flex-col gap-5 max-w-[65ch]">
                <p className="text-[17px] leading-[1.68] text-[#111110]/85">
                  {project.architecture}
                </p>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#55554f]">
                  {project.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-3">
                      <span className="font-coord text-[11px] text-[#ff3b1f] pt-1">
                        —
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline">
              <div className="lg:col-span-4 flex items-baseline gap-3">
                <span className="font-coord text-[11px] text-[#ff3b1f]">03</span>
                <h2 className="font-display text-3xl text-[#111110]">Outcome</h2>
              </div>
              <p className="lg:col-span-8 text-[17px] leading-[1.68] text-[#111110]/85 max-w-[65ch]">
                {project.outcome}
              </p>
            </div>
          </div>

          {/* Complete tool roster for this build */}
          <div
            data-case-reveal
            className="pb-16 sm:pb-20 border-b border-[#111110]/14 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <span className="font-coord text-[11px] uppercase tracking-[0.14em] text-[#55554f] mr-2">
              Technologies Used
            </span>
            {project.tools.map((toolId) => {
              const tool = TOOLS_BY_ID[toolId];
              if (!tool) return null;
              return (
                <span
                  key={toolId}
                  className="inline-flex items-center gap-2 text-[14px] text-[#111110]"
                >
                  <ToolIcon id={toolId} className="w-4 h-4 text-[#55554f]" />
                  <span>{tool.name}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Inverted obsidian Prev / Next project curtain switcher */}
        <nav
          aria-label="Adjacent case studies"
          className="w-full bg-[#141413] text-[#eaeae6] mt-0"
        >
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20 grid grid-cols-1 sm:grid-cols-2 gap-10">
            <button
              type="button"
              onClick={() =>
                navigateWithCurtain(`/work/${prevProject.id}`, prevProject.title)
              }
              className="group text-left flex flex-col gap-2"
            >
              <span className="inline-flex items-center gap-2 font-coord text-[11px] text-[#eaeae6]/55 group-hover:text-[#ff3b1f] transition-colors">
                <FiArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Project</span>
              </span>
              <span className="font-display text-3xl sm:text-5xl text-[#eaeae6] group-hover:translate-x-1 transition-transform">
                {prevProject.title}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigateWithCurtain(`/work/${nextProject.id}`, nextProject.title)
              }
              className="group text-left sm:text-right flex flex-col sm:items-end gap-2"
            >
              <span className="inline-flex items-center gap-2 font-coord text-[11px] text-[#eaeae6]/55 group-hover:text-[#ff3b1f] transition-colors">
                <span>Next Project</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="font-display text-3xl sm:text-5xl text-[#eaeae6] group-hover:-translate-x-1 transition-transform">
                {nextProject.title}
              </span>
            </button>
          </div>
        </nav>
      </main>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: PROJECTS.map((project) => ({ params: { slug: project.id } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<CaseStudyProps> = async (context) => {
  const slug = String(context.params?.slug || '');
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) {
    return { notFound: true };
  }
  const neighbors = getProjectNeighbors(PROJECTS, project.id);
  return {
    props: {
      project,
      prevProject: neighbors ? neighbors.prev : project,
      nextProject: neighbors ? neighbors.next : project,
    },
  };
};
