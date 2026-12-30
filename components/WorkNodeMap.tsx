import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiGrid,
  FiList,
  FiRotateCcw,
} from 'react-icons/fi';
import {
  DEFAULT_NODE_POSITIONS,
  PROJECT_CATEGORIES,
  PROJECTS,
  TOOLS_BY_ID,
  type NodeCoord,
  type ProjectCategory,
  type ProjectItem,
} from '../lib/portfolioData';
import {
  buildCubicBezierPath,
  buildNodeEdges,
  clampNodePosition,
  filterProjectsByCategory,
  formatCoord,
  isClickNotDrag,
  isSameNodePositions,
  normalizeNodePositions,
} from '../lib/geometry';
import { ToolIcon } from './ToolIcon';
import { useSiteTransition } from './TransitionProvider';

const STORAGE_KEY_POSITIONS = 'portfolio-node-map-positions-v1';
const STORAGE_KEY_VIEW = 'portfolio-work-view-v1';
const BOARD_VB = { w: 1000, h: 560 };

const CookieBannerPreview: React.FC = () => (
  <div className="w-full h-full bg-[#141413] flex items-center justify-center p-5 relative overflow-hidden">
    <div className="absolute inset-0 drafting-dots opacity-10" />
    <div className="relative w-full max-w-[260px] rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-md p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between text-[10px] font-coord text-[#eaeae6]/60">
        <span>Cookie Preferences</span>
        <span>0% Deps</span>
      </div>
      <div className="h-[1px] bg-white/10" />
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-1 rounded bg-[#eaeae6] text-[#111110] text-[10px] font-medium">
          Accept
        </span>
        <span className="px-2.5 py-1 rounded border border-white/20 text-[#eaeae6]/80 text-[10px]">
          Decline
        </span>
      </div>
    </div>
  </div>
);

export const WorkNodeMap: React.FC = () => {
  const { navigateWithCurtain, coordinatesEnabled } = useSiteTransition();
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'map' | 'index'>('map');
  const [positions, setPositions] = useState<Record<string, NodeCoord>>(
    DEFAULT_NODE_POSITIONS,
  );
  const [activeId, setActiveId] = useState<string>(PROJECTS[0].id);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const boardRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startPos: NodeCoord;
    moved: boolean;
  } | null>(null);

  // Restore saved coordinates and view mode safely
  useEffect(() => {
    try {
      const savedPos = localStorage.getItem(STORAGE_KEY_POSITIONS);
      if (savedPos) {
        const parsed = JSON.parse(savedPos);
        setPositions(normalizeNodePositions(parsed, DEFAULT_NODE_POSITIONS));
      }
      const savedView = localStorage.getItem(STORAGE_KEY_VIEW);
      if (savedView === 'map' || savedView === 'index') {
        setViewMode(savedView);
      }
    } catch {
      // Fall back to defaults cleanly
    }
  }, []);

  const persistPositions = (next: Record<string, NodeCoord>) => {
    try {
      localStorage.setItem(STORAGE_KEY_POSITIONS, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSetView = (next: 'map' | 'index') => {
    setViewMode(next);
    try {
      localStorage.setItem(STORAGE_KEY_VIEW, next);
    } catch {
      // Ignore storage errors
    }
  };

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, category),
    [category],
  );
  const filteredIds = useMemo(
    () => new Set(filteredProjects.map((p) => p.id)),
    [filteredProjects],
  );
  const edges = useMemo(() => buildNodeEdges(PROJECTS), []);
  const activeProject: ProjectItem = useMemo(
    () => PROJECTS.find((p) => p.id === activeId) || PROJECTS[0],
    [activeId],
  );
  const isCustomLayout = useMemo(
    () => !isSameNodePositions(positions, DEFAULT_NODE_POSITIONS),
    [positions],
  );

  // Keep active preview synced to filter category
  useEffect(() => {
    if (!filteredIds.has(activeId) && filteredProjects.length > 0) {
      setActiveId(filteredProjects[0].id);
    }
  }, [filteredIds, filteredProjects, activeId]);

  const handleReset = () => {
    setPositions(DEFAULT_NODE_POSITIONS);
    try {
      localStorage.removeItem(STORAGE_KEY_POSITIONS);
    } catch {
      // Ignore storage errors
    }
  };

  const handleStepActive = (delta: number) => {
    const list = filteredProjects.length > 0 ? filteredProjects : PROJECTS;
    const idx = list.findIndex((p) => p.id === activeProject.id);
    const nextIdx = (idx + delta + list.length) % list.length;
    setActiveId(list[nextIdx].id);
  };

  // Pointer dragging for crisp 60fps coordinate repositioning
  const handleNodePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    project: ProjectItem,
  ) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = positions[project.id] || project.nodePos;
    dragStateRef.current = {
      id: project.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPos: current,
      moved: false,
    };
    setActiveId(project.id);
    setDraggingId(project.id);
    document.body.classList.add('is-node-dragging');
    window.getSelection()?.removeAllRanges();
  };

  const handleNodePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    const board = boardRef.current;
    if (!drag || !board) return;

    const moved = !isClickNotDrag(
      { x: drag.startClientX, y: drag.startClientY },
      { x: e.clientX, y: e.clientY },
      6,
    );
    if (moved) drag.moved = true;
    if (!drag.moved) return;

    const rect = board.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
    const nextPos = clampNodePosition({
      x: drag.startPos.x + dxPct,
      y: drag.startPos.y + dyPct,
    });

    setPositions((prev) => ({ ...prev, [drag.id]: nextPos }));
  };

  const handleNodePointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    project: ProjectItem,
  ) => {
    const drag = dragStateRef.current;
    dragStateRef.current = null;
    setDraggingId(null);
    document.body.classList.remove('is-node-dragging');

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!drag) return;
    if (drag.moved) {
      persistPositions(positions);
    } else {
      navigateWithCurtain(`/work/${project.id}`, project.title);
    }
  };

  const handleNodePointerCancel = () => {
    dragStateRef.current = null;
    setDraggingId(null);
    document.body.classList.remove('is-node-dragging');
  };

  useEffect(() => {
    return () => {
      document.body.classList.remove('is-node-dragging');
    };
  }, []);

  const activeIdxInFiltered = Math.max(
    0,
    filteredProjects.findIndex((p) => p.id === activeProject.id),
  );

  return (
    <section
      id="work"
      className="relative w-full bg-[#eaeae6] text-[#111110] border-t border-[#111110]/12 py-20 sm:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        {/* Section header & clean single-line controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="flex flex-col gap-2">
            <p className="font-coord text-[11px] uppercase tracking-[0.16em] text-[#55554f]">
              02 / Selected Work
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.96] text-[#111110]">
              Project Constellation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Interactive category filter control */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex items-center gap-1 p-1 rounded-sm border border-[#111110]/15 bg-[#f4f4f0]"
            >
              {PROJECT_CATEGORIES.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-[12px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#111110] text-[#eaeae6]'
                        : 'text-[#55554f] hover:text-[#111110]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Map vs Index switch */}
            <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-sm border border-[#111110]/15 bg-[#f4f4f0]">
              <button
                type="button"
                onClick={() => handleSetView('map')}
                aria-pressed={viewMode === 'map'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'map'
                    ? 'bg-[#111110] text-[#eaeae6]'
                    : 'text-[#55554f] hover:text-[#111110]'
                }`}
              >
                <FiGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Map</span>
              </button>
              <button
                type="button"
                onClick={() => handleSetView('index')}
                aria-pressed={viewMode === 'index'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'index'
                    ? 'bg-[#111110] text-[#eaeae6]'
                    : 'text-[#55554f] hover:text-[#111110]'
                }`}
              >
                <FiList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Index</span>
              </button>
            </div>

            {isCustomLayout && viewMode === 'map' && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium rounded-sm border border-[#111110]/20 bg-[#f4f4f0] text-[#111110] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition-colors whitespace-nowrap shrink-0"
              >
                <FiRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop interactive drafting node map */}
        <div className={viewMode === 'map' ? 'hidden md:grid grid-cols-12 gap-6 items-stretch' : 'hidden'}>
          <div
            ref={boardRef}
            className="col-span-12 xl:col-span-8 relative h-[540px] lg:h-[580px] rounded-2xl bg-[#f2f2ee] border border-[#111110]/14 drafting-dots overflow-hidden select-none"
          >
            {/* Corner drafting registration crosshairs */}
            <span
              aria-hidden="true"
              className="absolute top-4 left-4 crosshair text-[#111110]/35"
            />
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 crosshair text-[#111110]/35"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-4 left-4 crosshair text-[#111110]/35"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-4 right-4 crosshair text-[#111110]/35"
            />

            {/* Subtle perimeter drafting label */}
            <div className="pointer-events-none absolute bottom-4 inset-x-10 flex items-center justify-between font-coord text-[10px] text-[#55554f]">
              <span>Drag any node to rearrange · Click to open case study</span>
              <span>
                {filteredProjects.length} of {PROJECTS.length} active
              </span>
            </div>

            {/* SVG bezier network connecting neighboring project nodes */}
            <svg
              viewBox={`0 0 ${BOARD_VB.w} ${BOARD_VB.h}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {edges.map((edge) => {
                const pFrom = positions[edge.from];
                const pTo = positions[edge.to];
                if (!pFrom || !pTo) return null;
                const d = buildCubicBezierPath(
                  { x: (pFrom.x / 100) * BOARD_VB.w, y: (pFrom.y / 100) * BOARD_VB.h },
                  { x: (pTo.x / 100) * BOARD_VB.w, y: (pTo.y / 100) * BOARD_VB.h },
                  0.14,
                );
                const involvesActive =
                  edge.from === activeProject.id || edge.to === activeProject.id;
                const bothVisible =
                  filteredIds.has(edge.from) && filteredIds.has(edge.to);

                return (
                  <path
                    key={edge.id}
                    d={d}
                    fill="none"
                    stroke={
                      involvesActive && bothVisible
                        ? '#ff3b1f'
                        : 'rgba(17,17,16,0.22)'
                    }
                    strokeWidth={involvesActive && bothVisible ? 1.8 : 1.1}
                    strokeDasharray={involvesActive ? undefined : '4 5'}
                    opacity={bothVisible ? 1 : 0.2}
                    className="transition-all duration-200"
                  />
                );
              })}
            </svg>

            {/* Draggable project nodes */}
            {PROJECTS.map((project) => {
              const pos = positions[project.id] || project.nodePos;
              const isActive = project.id === activeProject.id;
              const isMatch = filteredIds.has(project.id);
              const isDragging = draggingId === project.id;

              return (
                <button
                  key={project.id}
                  type="button"
                  data-node-id={project.id}
                  onPointerDown={(e) => handleNodePointerDown(e, project)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={(e) => handleNodePointerUp(e, project)}
                  onPointerCancel={handleNodePointerCancel}
                  onMouseEnter={() => setActiveId(project.id)}
                  onFocus={() => setActiveId(project.id)}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  aria-label={`Open case study for ${project.title}. Drag to reposition node.`}
                  className={`group absolute z-10 flex items-center gap-3 text-left transition-opacity duration-200 touch-none ${
                    isDragging ? 'z-30 scale-[1.03]' : ''
                  } ${isMatch ? 'opacity-100' : 'opacity-25 hover:opacity-75'}`}
                >
                  {/* Node geometric anchor dot */}
                  <span
                    className={`relative w-10 h-10 rounded-full flex items-center justify-center border font-coord text-[11px] shrink-0 transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#ff3b1f] border-[#ff3b1f] text-[#eaeae6] shadow-md'
                        : 'bg-[#eaeae6] border-[#111110]/40 text-[#111110] group-hover:border-[#ff3b1f] group-hover:text-[#ff3b1f]'
                    }`}
                  >
                    {project.index}
                  </span>

                  {/* Unboxed floating node label */}
                  <span
                    className={`px-3 py-2 rounded-sm border backdrop-blur-sm transition-colors duration-200 flex flex-col gap-0.5 ${
                      isActive
                        ? 'bg-[#141413] border-[#141413] text-[#eaeae6]'
                        : 'bg-[#f4f4f0]/95 border-[#111110]/15 text-[#111110] group-hover:border-[#111110]/45'
                    }`}
                  >
                    <span className="font-display text-[17px] leading-none whitespace-nowrap">
                      {project.title}
                    </span>
                    <span
                      className={`font-coord text-[10px] whitespace-nowrap ${
                        isActive ? 'text-[#eaeae6]/65' : 'text-[#55554f]'
                      }`}
                    >
                      {coordinatesEnabled
                        ? `x:${formatCoord(pos.x * 10)} y:${formatCoord(pos.y * 5.6)}`
                        : project.category}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Docked Inverted Obsidian Inspection Cutaway (Aida & You × Light Origins) */}
          <aside className="col-span-12 xl:col-span-4 cutaway-panel rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="relative h-[240px] lg:h-[260px] w-full overflow-hidden bg-[#0e0e0d]">
              {activeProject.customPreview === 'cookie-banner' ? (
                <CookieBannerPreview />
              ) : !brokenImages[activeProject.id] ? (
                <img
                  key={activeProject.id}
                  src={activeProject.image}
                  alt={activeProject.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({
                      ...prev,
                      [activeProject.id]: true,
                    }))
                  }
                  className="w-full h-full object-cover transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#1c1c1a] text-[#eaeae6]/60 font-coord text-xs">
                  {activeProject.title}
                </div>
              )}
              <div className="absolute inset-0 cutaway-scrim pointer-events-none" />

              <div className="absolute top-4 inset-x-4 flex items-center justify-between text-[11px] font-coord text-[#eaeae6]/75">
                <span>
                  {activeProject.index} / {activeProject.category}
                </span>
                <span>{activeProject.scope}</span>
              </div>

              <div className="absolute bottom-4 inset-x-5">
                <h3 className="font-display text-3xl text-[#eaeae6] leading-[1.0]">
                  {activeProject.title}
                </h3>
                <p className="text-[12px] text-[#eaeae6]/70 mt-1">
                  {activeProject.deliverable}
                </p>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <p className="text-[14px] leading-[1.6] text-[#eaeae6]/80">
                  {activeProject.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-2 border-t border-white/10">
                  {activeProject.tools.map((toolId) => {
                    const tool = TOOLS_BY_ID[toolId];
                    if (!tool) return null;
                    return (
                      <span
                        key={toolId}
                        className="inline-flex items-center gap-1.5 text-[12px] text-[#eaeae6]/75"
                      >
                        <ToolIcon id={toolId} className="w-3.5 h-3.5" />
                        <span>{tool.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() =>
                    navigateWithCurtain(
                      `/work/${activeProject.id}`,
                      activeProject.title,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-sm bg-[#ff3b1f] text-[#eaeae6] px-4 py-2.5 text-[12px] font-medium hover:bg-[#eaeae6] hover:text-[#111110] transition-colors whitespace-nowrap"
                >
                  <span>Open Case Study</span>
                  <FiArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepActive(-1)}
                    aria-label="Previous project preview"
                    className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-[#eaeae6] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition-colors"
                  >
                    <FiArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-coord text-[11px] text-[#eaeae6]/60 min-w-[38px] text-center">
                    {String(activeIdxInFiltered + 1).padStart(2, '0')}/
                    {String(filteredProjects.length || 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepActive(1)}
                    aria-label="Next project preview"
                    className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-[#eaeae6] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition-colors"
                  >
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Hairline Editorial Index Table (also shown on mobile regardless of mode) */}
        <div
          className={
            viewMode === 'index' ? 'block' : 'block md:hidden'
          }
        >
          <div className="border-t border-[#111110]/15 divide-y divide-[#111110]/12">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() =>
                  navigateWithCurtain(`/work/${project.id}`, project.title)
                }
                className="group w-full py-6 px-2 text-left grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-[#e1e1db]/65 transition-colors"
              >
                <span className="md:col-span-1 font-coord text-[12px] text-[#55554f] group-hover:text-[#ff3b1f] transition-colors">
                  {project.index}
                </span>
                <span className="md:col-span-4 font-display text-2xl sm:text-3xl text-[#111110] group-hover:translate-x-1 transition-transform">
                  {project.title}
                </span>
                <span className="md:col-span-3 text-[13px] text-[#55554f]">
                  {project.category} · {project.scope}
                </span>
                <span className="md:col-span-3 flex flex-wrap items-center gap-3 text-[#111110]/70">
                  {project.tools.slice(0, 4).map((toolId) => (
                    <ToolIcon key={toolId} id={toolId} className="w-4 h-4" />
                  ))}
                </span>
                <span className="hidden md:flex md:col-span-1 justify-end text-[#111110] group-hover:text-[#ff3b1f] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
                  <FiArrowUpRight className="w-5 h-5" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Quiet footer link beneath work canvas */}
        <div className="mt-8 flex items-center justify-between gap-4 text-[12px] font-coord text-[#55554f]">
          <span>Interactive node map · Dedicated case-study pages</span>
          <a
            href="https://github.com/JAGADEESHWARAN20?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#111110] hover:text-[#ff3b1f] transition-colors whitespace-nowrap"
          >
            <span>All repositories on GitHub</span>
            <FiArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default WorkNodeMap;
