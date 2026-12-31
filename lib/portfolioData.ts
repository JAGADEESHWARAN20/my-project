export type ToolCategory = 'Frontend' | 'Backend & Data' | 'Design' | 'Workflow';

export type ProjectCategory = 'All' | 'Full-Stack' | 'UI & Creative' | 'Tools';

export type ToolId =
  | 'react'
  | 'nextjs'
  | 'typescript'
  | 'javascript'
  | 'tailwindcss'
  | 'html5'
  | 'css'
  | 'sass'
  | 'threejs'
  | 'nodejs'
  | 'express'
  | 'mongodb'
  | 'sqlite'
  | 'prisma'
  | 'python'
  | 'figma'
  | 'photoshop'
  | 'canva'
  | 'git'
  | 'gitlab'
  | 'vercel'
  | 'postman';

export interface NodeCoord {
  x: number;
  y: number;
}

export interface ToolItem {
  id: ToolId;
  name: string;
  category: ToolCategory;
  accent: string;
}

export interface ExperienceItem {
  id: string;
  index: string;
  stage: string;
  role: string;
  company: string;
  url?: string;
  period: string;
  coords: { x: number; y: number };
  summary: string;
  highlights: string[];
  tools: ToolId[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  scope: string;
  deliverable: string;
  role: string;
  category: Exclude<ProjectCategory, 'All'>;
  nodePos: NodeCoord;
  neighbors: string[];
  summary: string;
  overview: string;
  architecture: string;
  outcome: string;
  details: string[];
  image: string;
  imageAlt: string;
  customPreview?: 'cookie-banner';
  repoUrl?: string;
  liveUrl?: string;
  tools: ToolId[];
}

export const PROFILE = {
  name: 'Jagadeeshwaran',
  wordmark: 'Systems & Form',
  roleLine: 'Full-Stack Engineer & UI Designer',
  company: 'Rewindrite Electric Private Limited',
  locationNote: 'Dashboards, design systems, and thoughtful web tools.',
  identityCover: '/images/bento-identity.webp',
  identityCoverAlt:
    'Brushed aluminum architectural plate and frosted glass prism on a bone-grey drafting stone with a thin vermilion registration line',
  thesis:
    'I engineer operational dashboards, AI-enabled research workflows, and composable UI libraries with architectural restraint.',
  about:
    'With 2+ years across React, Next.js, TypeScript, and full-stack product delivery, I bridge systems engineering with sharp editorial interface design—turning complex workflows into calm, legible software.',
  email: 'jagadeeshwaransp5@gmail.com',
  resumePath: '/resume.pdf',
  githubUrl: 'https://github.com/JAGADEESHWARAN20?tab=repositories',
  githubProfileUrl: 'https://github.com/JAGADEESHWARAN20',
  linkedinUrl: 'https://www.linkedin.com/in/jagadeeshwaran-20-sp/',
  socials: [
    {
      label: 'GitHub',
      url: 'https://github.com/JAGADEESHWARAN20?tab=repositories',
    },
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/jagadeeshwaran-20-sp/',
    },
    {
      label: 'X / Twitter',
      url: 'https://twitter.com/jagadeeshodayar',
    },
    {
      label: 'Instagram',
      url: 'https://instagram.com/jagadeeshwaran.insta',
    },
  ],
};

// Chronological trajectory plotted left-to-right on the pinned coordinate timeline
export const EXPERIENCE_JOURNEY: ExperienceItem[] = [
  {
    id: 'internshala',
    index: '01',
    stage: 'Visual Craft',
    role: 'Graphic Designer',
    company: 'Internshala',
    period: 'Foundation',
    coords: { x: 10, y: 74 },
    summary:
      'Created branding assets, posters, and visual systems grounded in typography, hierarchy, and color theory.',
    highlights: [
      'Produced campaign visuals across RGB and CMYK color spaces using Figma, Photoshop, and Canva.',
      'Built strong instincts for grid tension, negative space, and typographic pacing before moving full-time into code.',
    ],
    tools: ['figma', 'photoshop', 'canva'],
  },
  {
    id: 'exposys',
    index: '02',
    stage: 'Full-Stack Basics',
    role: 'Web Developer Intern',
    company: 'Exposys Data Labs',
    period: 'Internship',
    coords: { x: 36, y: 34 },
    summary:
      'Built a full-stack Hotel Table Reservation System using Node.js, MongoDB, and Tailwind CSS.',
    highlights: [
      'Designed RESTful CRUD workflows simplifying reservation booking for both guests and floor staff.',
      'Connected client-side booking validation seamlessly with persistent MongoDB storage.',
    ],
    tools: ['mongodb', 'nodejs', 'html5', 'tailwindcss', 'javascript', 'vercel'],
  },
  {
    id: 'fileago',
    index: '03',
    stage: 'Product Interfaces',
    role: 'Web Developer',
    company: 'Fileago',
    url: 'https://fileago.com',
    period: 'Previous',
    coords: { x: 64, y: 66 },
    summary:
      'Developed time management applications and interactive dashboards with live charting across teams.',
    highlights: [
      'Shipped responsive React.js and Tailwind CSS interfaces translating design specs accurately into production.',
      'Implemented real-time data updates and interactive visualization views for daily team operations.',
    ],
    tools: ['javascript', 'react', 'mongodb', 'sqlite', 'gitlab', 'tailwindcss'],
  },
  {
    id: 'rewindrite',
    index: '04',
    stage: 'Systems & AI Research',
    role: 'Full-Stack Engineer',
    company: 'Rewindrite Electric Private Limited',
    url: 'https://rewindrite.com',
    period: 'Present',
    coords: { x: 90, y: 26 },
    summary:
      'Building internal operational dashboards, management platforms, and AI-enabled research workflows.',
    highlights: [
      'Architecting modular internal management platforms uniting daily engineering and operational workflows.',
      'Integrating structured data pipelines with AI-enabled research tooling to accelerate product decisions.',
    ],
    tools: ['react', 'nextjs', 'typescript', 'nodejs', 'tailwindcss', 'mongodb'],
  },
];

// Reverse order for quick summary references where Present leads
export const EXPERIENCE: ExperienceItem[] = [...EXPERIENCE_JOURNEY].reverse();

export interface FluxPillar {
  index: string;
  title: string;
  tagline: string;
  description: string;
  activeRoute: 'primitives' | 'flux' | 'runtime';
}

export const FEATURED_SYSTEM = {
  eyebrow: 'Component System',
  title: 'Methodized Flux',
  subtitle: 'Creative Design & Developer Library',
  status: 'In Development',
  image: '/images/bento-flux.webp',
  imageAlt:
    'Modular frosted acrylic blocks and matte dark anodized aluminum tiles aligned on a dark obsidian drafting surface with a thin vermilion metallic bar',
  summary:
    'A modular software development and UI library exploring methodical, flux-inspired state flow and composable interface primitives for faster product engineering.',
  pillars: [
    {
      index: '01',
      title: 'Composable Primitives',
      tagline: 'Layout grammar without wrapper soup',
      description:
        'Unopinionated structural components engineered for predictable spatial math, crisp optical borders, and clean theme tokenization across dashboards and editorial sites.',
      activeRoute: 'primitives',
    },
    {
      index: '02',
      title: 'Flux State Flow',
      tagline: 'Unidirectional clarity from prototype to scale',
      description:
        'Methodical action-to-view state choreography that keeps complex multi-pane operational tools readable, testable, and effortless to extend.',
      activeRoute: 'flux',
    },
    {
      index: '03',
      title: 'Lightweight Runtime',
      tagline: 'Motion and accessibility without bundle bloat',
      description:
        'Zero-bloat primitives favoring native CSS, compositor-only transitions, keyboard navigation, and automatic reduced-motion respect out of the box.',
      activeRoute: 'runtime',
    },
  ] as FluxPillar[],
  tools: ['typescript', 'react', 'tailwindcss', 'figma'] as ToolId[],
};

export const TOOLS: ToolItem[] = [
  { id: 'react', name: 'React', category: 'Frontend', accent: '#0EA5E9' },
  { id: 'nextjs', name: 'Next.js', category: 'Frontend', accent: '#111110' },
  { id: 'typescript', name: 'TypeScript', category: 'Frontend', accent: '#2563EB' },
  { id: 'javascript', name: 'JavaScript', category: 'Frontend', accent: '#CA8A04' },
  { id: 'tailwindcss', name: 'Tailwind CSS', category: 'Frontend', accent: '#0284C7' },
  { id: 'html5', name: 'HTML5', category: 'Frontend', accent: '#DC2626' },
  { id: 'css', name: 'CSS3', category: 'Frontend', accent: '#1D4ED8' },
  { id: 'sass', name: 'Sass', category: 'Frontend', accent: '#BE185D' },
  { id: 'threejs', name: 'Three.js', category: 'Frontend', accent: '#111110' },

  { id: 'nodejs', name: 'Node.js', category: 'Backend & Data', accent: '#15803D' },
  { id: 'express', name: 'Express', category: 'Backend & Data', accent: '#27272A' },
  { id: 'mongodb', name: 'MongoDB', category: 'Backend & Data', accent: '#16A34A' },
  { id: 'sqlite', name: 'SQLite', category: 'Backend & Data', accent: '#0369A1' },
  { id: 'prisma', name: 'Prisma', category: 'Backend & Data', accent: '#111110' },
  { id: 'python', name: 'Python', category: 'Backend & Data', accent: '#1E40AF' },
  { id: 'postman', name: 'REST APIs', category: 'Backend & Data', accent: '#EA580C' },

  { id: 'figma', name: 'Figma', category: 'Design', accent: '#E11D48' },
  { id: 'photoshop', name: 'Photoshop', category: 'Design', accent: '#0284C7' },
  { id: 'canva', name: 'Canva', category: 'Design', accent: '#0D9488' },

  { id: 'git', name: 'Git', category: 'Workflow', accent: '#DC2626' },
  { id: 'gitlab', name: 'GitLab', category: 'Workflow', accent: '#EA580C' },
  { id: 'vercel', name: 'Vercel', category: 'Workflow', accent: '#111110' },
];

export const TOOLS_BY_ID: Record<ToolId, ToolItem> = TOOLS.reduce(
  (acc, tool) => {
    acc[tool.id] = tool;
    return acc;
  },
  {} as Record<ToolId, ToolItem>,
);

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend',
  'Backend & Data',
  'Design',
  'Workflow',
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Full-Stack',
  'UI & Creative',
  'Tools',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'shop-with-dashboard',
    index: '01',
    title: 'Shop With Dashboard',
    scope: 'Individual',
    deliverable: 'Storefront & Admin Platform',
    role: 'Full-Stack Developer',
    category: 'Full-Stack',
    nodePos: { x: 20, y: 30 },
    neighbors: ['movie-app', 'threejs-portfolio', 'resume-builder'],
    summary:
      'Storefront paired with an admin dashboard for inventory, orders, and revenue analytics.',
    overview:
      'An integrated commerce platform designed to remove the friction between customer-facing product browsing and internal catalog operations—built inside one cohesive Next.js codebase.',
    architecture:
      'Powered by Next.js App Router, TypeScript, Prisma ORM, and MongoDB. RESTful route handlers manage product CRUD, order tracking, and dashboard metrics with toast feedback and strict schema typing.',
    outcome:
      'Unified storefront and internal tooling under shared UI primitives, establishing the component patterns that later inspired Methodized Flux.',
    details: [
      'Built with Next.js App Router, TypeScript, Prisma ORM, and MongoDB.',
      'Implements REST API endpoints with toast feedback and responsive admin data views.',
      'Designed around clean component separation between storefront and internal tooling.',
    ],
    image: '/images/bento-shop.webp',
    imageAlt: 'Layered smoked acrylic and brushed dark titanium plinth with a subtle vermilion bar on concrete',
    repoUrl: 'https://github.com/JAGADEESHWARAN20/Shopwithdashboard',
    tools: ['typescript', 'nextjs', 'react', 'mongodb', 'prisma', 'tailwindcss'],
  },
  {
    id: 'movie-app',
    index: '02',
    title: 'Movie-App',
    scope: 'Internship',
    deliverable: 'TMDB Film Explorer',
    role: 'Frontend Developer',
    category: 'Full-Stack',
    nodePos: { x: 46, y: 20 },
    neighbors: ['shop-with-dashboard', 'threejs-portfolio', 'cookie-popup'],
    summary:
      'Interactive film discovery app powered by TMDB API with client routing and custom SCSS.',
    overview:
      'A responsive cinema discovery interface enabling rapid exploration of trending releases, ratings, genres, and detailed title pages backed by live TMDB catalog data.',
    architecture:
      'Constructed with React, dynamic client-side routing, modular SCSS styling, and asynchronous REST fetching with clean loading skeletons and fallback views.',
    outcome:
      'Deployed live on Vercel as an internship showcase demonstrating crisp layout rhythm across rich poster media.',
    details: [
      'Fetches live catalog data, ratings, and details from the TMDB REST API.',
      'Features responsive browsing grids, search views, and smooth route transitions.',
      'Deployed live on Vercel.',
    ],
    image: '/images/bento-movie.webp',
    imageAlt: 'Matte black cinema lens with vermilion barrel ring beside smoked glass film frames',
    liveUrl: 'https://movie-r-app.vercel.app/',
    tools: ['javascript', 'react', 'sass', 'vercel'],
  },
  {
    id: 'threejs-portfolio',
    index: '03',
    title: '3JS Portfolio',
    scope: 'Individual',
    deliverable: 'Spatial 3D Web Showcase',
    role: 'Creative Developer',
    category: 'UI & Creative',
    nodePos: { x: 52, y: 58 },
    neighbors: ['shop-with-dashboard', 'movie-app', 'portfolio-v1'],
    summary:
      'Spatial 3D web portfolio combining React, Three.js scenes, and animated sequencing.',
    overview:
      'An exploratory portfolio pushing beyond flat document pages by placing interactive Three.js geometry and spatial lighting directly inside a structured React experience.',
    architecture:
      'Combines WebGL canvases driven by Three.js with timeline choreography and direct EmailJS inquiry dispatch, keeping DOM typography sharp above the spatial layer.',
    outcome:
      'Strengthened real-time rendering instincts—balancing visual ambition with frame-budget discipline and legible navigation.',
    details: [
      'Integrates interactive WebGL scenes via Three.js inside a React component architecture.',
      'Pairs timeline choreography with direct EmailJS inquiry delivery.',
    ],
    image: '/images/bento-threejs.webp',
    imageAlt: 'Interlocking translucent smoked glass cubes and steel wireframe rings with vermilion highlight',
    repoUrl: 'https://github.com/JAGADEESHWARAN20/3D-Portfolio',
    tools: ['react', 'threejs', 'javascript', 'tailwindcss'],
  },
  {
    id: 'portfolio-v1',
    index: '04',
    title: 'Portfolio v1',
    scope: 'Individual',
    deliverable: 'First-Generation Portfolio',
    role: 'Designer & Developer',
    category: 'UI & Creative',
    nodePos: { x: 78, y: 74 },
    neighbors: ['threejs-portfolio', 'cookie-popup'],
    summary:
      'First-generation React portfolio crafted with Tailwind CSS and timeline animations.',
    overview:
      'The original personal site establishing my voice across frontend engineering and interface design—experimenting with custom cursors, dark mode switching, and fluid role transitions.',
    architecture:
      'Built on React and Tailwind CSS with lightweight animation sequencing and static resume delivery.',
    outcome:
      'Served as the working baseline and critique target that directly catalyzed this architectural bone-grey redesign.',
    details: [
      'Focused on crisp typographic hierarchy, responsive layouts, and motion sequencing.',
      'Served as the foundation that evolved into this architectural drafting redesign.',
    ],
    image: '/images/portfolio-v1.webp',
    imageAlt: 'Screenshot of Portfolio v1 website interface',
    repoUrl: 'https://github.com/JAGADEESHWARAN20/Personal-Portfolio-Using-React-Js',
    tools: ['javascript', 'react', 'tailwindcss'],
  },
  {
    id: 'resume-builder',
    index: '05',
    title: 'Resume-Builder',
    scope: 'University',
    deliverable: 'ATS Desktop Generator',
    role: 'Python Developer',
    category: 'Tools',
    nodePos: { x: 24, y: 74 },
    neighbors: ['shop-with-dashboard', 'threejs-portfolio'],
    summary:
      'ATS-friendly desktop resume generator built with Python, TTKBootstrap, and SQLite.',
    overview:
      'A focused desktop tool created during university to help students generate cleanly structured, Applicant Tracking System friendly resumes without wrestling with brittle word-processor margins.',
    architecture:
      'Developed in Python with a TTKBootstrap desktop interface, structured DOCX templating, and persistent local/document storage backed by SQLite and MongoDB.',
    outcome:
      'Cut repetitive formatting effort into a reliable repeatable schema-to-document pipeline.',
    details: [
      'Generates cleanly structured DOCX resumes formatted for Applicant Tracking Systems.',
      'Supports local and document persistence using SQLite and MongoDB.',
    ],
    image: '/images/bento-resume.webp',
    imageAlt: 'Fanned matte off-white archival sheets beside a black drafting ruler and vermilion ribbon',
    repoUrl: 'https://github.com/JAGADEESHWARAN20/Resume-Generator',
    tools: ['python', 'mongodb', 'sqlite'],
  },
  {
    id: 'cookie-popup',
    index: '06',
    title: 'Cookie-popup',
    scope: 'Open Source',
    deliverable: 'Zero-Dependency Component',
    role: 'Author',
    category: 'Tools',
    nodePos: { x: 80, y: 32 },
    neighbors: ['movie-app', 'portfolio-v1'],
    summary:
      'Lightweight, zero-dependency consent popup component in vanilla HTML, CSS, and JS.',
    overview:
      'A drop-in privacy consent banner engineered to ship clean compliance interactions on static sites or framework apps without inflating JavaScript bundles.',
    architecture:
      'Pure semantic HTML5, modern CSS3 transitions, and vanilla JavaScript persistence—requiring zero external libraries or build steps.',
    outcome:
      'Published open source as a clean reusable utility demonstrating restraint and standards-first UI engineering.',
    details: [
      'Designed as a minimal drop-in consent UI with zero external dependencies.',
      'Easily styled for static sites or framework-backed applications.',
    ],
    image: '/images/hero-cutaway-dark.webp',
    imageAlt: 'Minimalist consent banner component interface preview',
    customPreview: 'cookie-banner',
    repoUrl: 'https://github.com/JAGADEESHWARAN20/Cookie-popup',
    tools: ['javascript', 'html5', 'css'],
  },
];

export const DEFAULT_NODE_POSITIONS: Record<string, NodeCoord> = PROJECTS.reduce(
  (acc, project) => {
    acc[project.id] = { ...project.nodePos };
    return acc;
  },
  {} as Record<string, NodeCoord>,
);

export const DEFAULT_PROJECT_ORDER = PROJECTS.map((project, idx) => ({
  slot: `proj-slot-${idx + 1}`,
  item: project.id,
}));
