import React from 'react';
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiCss,
  SiSass,
  SiThreedotjs,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiSqlite,
  SiPrisma,
  SiPython,
  SiFigma,
  SiGit,
  SiGitlab,
  SiVercel,
  SiPostman,
} from 'react-icons/si';
import { DiPhotoshop } from 'react-icons/di';
import type { ToolId } from '../lib/portfolioData';

interface ToolIconProps {
  id: ToolId;
  className?: string;
}

const CanvaMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="12" r="10.5" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M15.6 14.35c-.75 1.15-1.95 1.9-3.35 1.9-2.25 0-3.85-1.7-3.85-4.15 0-2.55 1.75-4.35 4.05-4.35 1.4 0 2.55.7 3.15 1.8"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const ToolIcon: React.FC<ToolIconProps> = ({ id, className = 'w-4 h-4' }) => {
  switch (id) {
    case 'react':
      return <SiReact className={className} aria-hidden="true" />;
    case 'nextjs':
      return <SiNextdotjs className={className} aria-hidden="true" />;
    case 'typescript':
      return <SiTypescript className={className} aria-hidden="true" />;
    case 'javascript':
      return <SiJavascript className={className} aria-hidden="true" />;
    case 'tailwindcss':
      return <SiTailwindcss className={className} aria-hidden="true" />;
    case 'html5':
      return <SiHtml5 className={className} aria-hidden="true" />;
    case 'css':
      return <SiCss className={className} aria-hidden="true" />;
    case 'sass':
      return <SiSass className={className} aria-hidden="true" />;
    case 'threejs':
      return <SiThreedotjs className={className} aria-hidden="true" />;
    case 'nodejs':
      return <SiNodedotjs className={className} aria-hidden="true" />;
    case 'express':
      return <SiExpress className={className} aria-hidden="true" />;
    case 'mongodb':
      return <SiMongodb className={className} aria-hidden="true" />;
    case 'sqlite':
      return <SiSqlite className={className} aria-hidden="true" />;
    case 'prisma':
      return <SiPrisma className={className} aria-hidden="true" />;
    case 'python':
      return <SiPython className={className} aria-hidden="true" />;
    case 'figma':
      return <SiFigma className={className} aria-hidden="true" />;
    case 'photoshop':
      return <DiPhotoshop className={className} aria-hidden="true" />;
    case 'canva':
      return <CanvaMark className={className} />;
    case 'git':
      return <SiGit className={className} aria-hidden="true" />;
    case 'gitlab':
      return <SiGitlab className={className} aria-hidden="true" />;
    case 'vercel':
      return <SiVercel className={className} aria-hidden="true" />;
    case 'postman':
      return <SiPostman className={className} aria-hidden="true" />;
    default:
      return null;
  }
};

export default ToolIcon;
