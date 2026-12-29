import type { UserProfile, TechStackItem, Project, Experience, Education, Certification, FocusArea, WorkHighlight } from '../types';
import docucanvasShot from '../../assets/project-images/doc-canvas.webp';
import docucanvasShotSmall from '../../assets/project-images/doc-canvas-700.webp';
import pulseShot from '../../assets/project-images/dashboard.webp';
import pulseShotSmall from '../../assets/project-images/dashboard-700.webp';
import kanbanShot from '../../assets/project-images/kanban.webp';
import kanbanShotSmall from '../../assets/project-images/kanban-700.webp';
import giftShot from '../../assets/project-images/gift.webp';
import giftShotSmall from '../../assets/project-images/gift-700.webp';
import auraShot from '../../assets/project-images/aura.webp';
import auraShotSmall from '../../assets/project-images/aura-700.webp';

export const profile: UserProfile = {
  name: 'Alif Sakib',
  formalName: 'Md. Sakib Hossain Alif',
  intro:
    'Frontend developer with 3+ years in React, Next.js and TypeScript. I work on the hard parts of the UI: visual flow builders, canvas document editors, rich text and real-time dashboards.',
  location: 'Dhaka, Bangladesh',
  isOpenToWork: true,
  statusText: 'Open to new roles & freelance work',
  aboutParagraphs: [
    "I'm a frontend developer from Dhaka who enjoys turning messy, complex workflows into interfaces people can actually use. Over the last 3+ years I've worked across four product teams: a multi-channel messaging platform, a document management system, a national courier network and an agri-tech marketplace.",
    'Most of my work sits where UI gets difficult: node-based flow builders with React Flow, canvas editors with React Konva, rich text with Slate, and live data over WebSockets and GraphQL. I care about clean, typed code, automated tests with Playwright, and documentation the next developer can follow.',
  ],
  githubUrl: 'https://github.com/AlifSakib',
  linkedinUrl: 'https://linkedin.com/in/alifsakib',
  email: 'alifsakib@gmail.com',
  phone: '+880 177 577 8144',
};

export const focusAreas: FocusArea[] = [
  {
    title: 'Complex interactive UIs',
    description:
      'Visual flow builders, canvas-based document editors, form and query builders, and rich text editing for non-technical users.',
    tags: ['React Flow', 'React Konva', 'Slate', 'dnd-kit'],
  },
  {
    title: 'Real-time & data-heavy apps',
    description:
      'Dashboards and tracking systems that stay in sync with the backend, from API contracts to live WebSocket updates.',
    tags: ['GraphQL', 'Apollo', 'WebSockets', 'React Query'],
  },
  {
    title: 'Reliable, maintainable code',
    description:
      'Typed components, state that is easy to reason about, end-to-end tests that catch regressions early, and clear docs for the team.',
    tags: ['TypeScript', 'Redux Toolkit', 'Playwright'],
  },
  {
    title: 'Building with AI',
    description:
      'I use Claude Code and custom Claude skills every day to move faster on features and refactoring, and I build AI into products, like the Gemini-powered recommendations in GiftGenie.',
    tags: ['Claude Code', 'Claude skills', 'Gemini API'],
  },
];

export const techStackList: TechStackItem[] = [
  { name: 'React', iconKey: 'react', group: 'Languages & Frameworks' },
  { name: 'Next.js', iconKey: 'nextjs', group: 'Languages & Frameworks' },
  { name: 'TypeScript', iconKey: 'typescript', group: 'Languages & Frameworks' },
  { name: 'JavaScript (ES6+)', iconKey: 'javascript', group: 'Languages & Frameworks' },
  { name: 'Node.js', iconKey: 'nodejs', group: 'Languages & Frameworks' },
  { name: 'Express.js', iconKey: 'nodejs', group: 'Languages & Frameworks' },

  { name: 'Redux Toolkit', iconKey: 'redux', group: 'State & Data' },
  { name: 'React Query', iconKey: 'reactquery', group: 'State & Data' },
  { name: 'GraphQL', iconKey: 'graphql', group: 'State & Data' },
  { name: 'Apollo Client', iconKey: 'graphql', group: 'State & Data' },
  { name: 'REST APIs', iconKey: 'rest', group: 'State & Data' },
  { name: 'WebSockets (Socket.IO)', iconKey: 'socket', group: 'State & Data' },

  { name: 'React Flow', iconKey: 'reactflow', group: 'Interactive UI' },
  { name: 'React Konva', iconKey: 'reactkonva', group: 'Interactive UI' },
  { name: 'Slate', iconKey: 'slate', group: 'Interactive UI' },
  { name: 'dnd-kit', iconKey: 'dndkit', group: 'Interactive UI' },

  { name: 'Tailwind CSS', iconKey: 'tailwind', group: 'Styling' },
  { name: 'Material-UI', iconKey: 'mui', group: 'Styling' },
  { name: 'CSS / Sass', iconKey: 'sass', group: 'Styling' },

  { name: 'Playwright', iconKey: 'playwright', group: 'Testing & Tooling' },
  { name: 'Git', iconKey: 'git', group: 'Testing & Tooling' },
  { name: 'Docker', iconKey: 'docker', group: 'Testing & Tooling' },
  { name: 'Vite', iconKey: 'vite', group: 'Testing & Tooling' },

  { name: 'Claude Code', iconKey: 'claude', group: 'AI' },
  { name: 'Google Gemini API', iconKey: 'gemini', group: 'AI' },
];

export const projects: Project[] = [
  {
    id: 'docucanvas',
    title: 'DocuCanvas',
    tagline: 'A document studio for marking up, comparing and signing multi-page documents.',
    description:
      'Multi-page annotation canvas with drawing and shape tools, a form builder with fill-and-sign mode, split-screen visual diffing and PDF export, all running in the browser.',
    category: 'Canvas',
    image: docucanvasShot,
    imageSmall: docucanvasShotSmall,
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'jsPDF'],
    liveUrl: 'https://docu-canvas-zeta.vercel.app',
    githubUrl: 'https://github.com/AlifSakib/DocuCanvas',
    keyFeatures: [
      'Markup tools: pen, highlighter, shapes, arrows, connectors and measurements',
      'Form builder with a fill-and-sign mode and a touch-friendly signature pad',
      'Split-screen comparison with an overlay slider to spot changes',
      'Threaded review comments pinned to the document',
      'Client-side PDF and JSON export',
    ],
    architectureNotes:
      'Annotations live in a separate vector layer with their own undo/redo history, so the document and the markup can change independently.',
    interactiveDemoId: 'docucanvas',
  },
  {
    id: 'pulse-analytics',
    title: 'Pulse Analytics',
    tagline: 'A SaaS dashboard for tracking live metrics, retention and revenue in one place.',
    description:
      'Interactive charts, conversion funnels and a live transaction feed, with time-range comparison and a responsive layout that works from phone to wide screen.',
    category: 'Dashboard',
    image: pulseShot,
    imageSmall: pulseShotSmall,
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts'],
    liveUrl: 'https://pulse-analytics-lyart.vercel.app',
    githubUrl: 'https://github.com/AlifSakib/pulse-analytics',
    keyFeatures: [
      'Metric cards with week-over-week change',
      'Revenue and conversion area charts with time slicing',
      'Live transaction feed with status filters',
      'CSV export and dark / light themes',
    ],
    architectureNotes: 'Chart data is memoized and resize handling is debounced so large series stay smooth.',
    interactiveDemoId: 'analytics',
  },
  {
    id: 'gift-genie',
    title: 'GiftGenie',
    tagline: 'AI gift recommendations matched to the occasion, the person and the budget.',
    description:
      'Uses Google Gemini to suggest gifts for weddings, Eid, birthdays and more, with budget tiers in BDT and USD, links to local shops and a WhatsApp ordering flow for gift hampers.',
    category: 'AI',
    image: giftShot,
    imageSmall: giftShotSmall,
    techStack: ['React', 'TypeScript', 'Google Gemini API'],
    liveUrl: 'https://giftgenie-liard.vercel.app',
    githubUrl: 'https://github.com/AlifSakib/giftgenie',
    keyFeatures: [
      'Gemini-powered suggestions from occasion, relationship, age and interests',
      'Budget tiers with BDT ৳ / USD $ conversion',
      'Greeting card generator',
      'One-tap WhatsApp ordering for curated hampers',
    ],
    interactiveDemoId: 'gift-genie',
  },
  {
    id: 'cocreate-kanban',
    title: 'CoCreate Kanban',
    tagline: 'A drag-and-drop board for planning and tracking team work.',
    description:
      'Kanban board with smooth drag-and-drop between columns, priority and assignee tags, subtask checklists and time estimates, saved locally so nothing is lost on refresh.',
    category: 'Productivity',
    image: kanbanShot,
    imageSmall: kanbanShotSmall,
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Motion'],
    liveUrl: 'https://cocreate-workflow-kanban-suite.vercel.app',
    githubUrl: 'https://github.com/AlifSakib/COCREATE-WORKFLOW-KANBAN-SUITE',
    keyFeatures: [
      'Backlog, In Progress, Review and Done columns',
      'Subtask checklists with progress bars',
      'Priority badges and assignee tags',
      'Quick duplicate and archive actions',
    ],
    architectureNotes: 'Board state is handled by an immutable reducer with optimistic updates and local persistence.',
    interactiveDemoId: 'kanban',
  },
  {
    id: 'aura-weather',
    title: 'Aura Weather',
    tagline: 'Weather and air-quality forecasts with a calm, clean interface.',
    description:
      'City search, hourly and 7-day forecasts, air quality, UV and wind details, with backgrounds that change with the weather.',
    category: 'API App',
    image: auraShot,
    imageSmall: auraShotSmall,
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Chart.js', 'REST API'],
    liveUrl: 'https://aura-global-weather-air-quality-hub.vercel.app',
    githubUrl: 'https://github.com/AlifSakib/Aura-Global-Weather-Air-Quality-Hub',
    keyFeatures: [
      'City search with autocomplete',
      'Hourly temperature chart and 7-day forecast',
      'Humidity, dew point, UV index and wind gusts',
      'Celsius / Fahrenheit toggle',
    ],
    architectureNotes: 'A small caching layer avoids duplicate API requests and handles slow networks gracefully.',
    interactiveDemoId: 'weather',
  },
];

export const experiences: Experience[] = [
  {
    id: 'red-it',
    role: 'Frontend Developer',
    company: 'The Red IT',
    location: 'Dhaka, Bangladesh',
    period: 'Jun 2025 – Present',
    type: 'Full-time',
    summary: 'Multi-channel messaging platform',
    bullets: [
      'Build interactive UI features and visual graph flows for a multi-channel messaging platform.',
      'Connect and manage data with GraphQL and REST APIs.',
      'Built rich text editing experiences with Slate.',
      'Write Playwright end-to-end tests to catch regressions early.',
      'Use Claude Code and custom Claude skills to speed up development and refactoring.',
      'Fix UI issues and write clear documentation for the team.',
    ],
    tech: ['React', 'Next.js', 'TypeScript', 'React Flow', 'GraphQL', 'REST APIs', 'Slate', 'Playwright', 'Claude Code'],
  },
  {
    id: 'fairpattern',
    role: 'Frontend Developer',
    company: 'FairPattern',
    location: 'Dhaka, Bangladesh',
    period: 'Jun 2024 – Jun 2025',
    type: 'Full-time',
    summary: 'Document management system',
    bullets: [
      'Built a React Konva document editor and a split-screen viewer to unify user workflows.',
      'Designed a TypeScript dynamic form and query builder for non-technical users.',
      'Migrated app state to Redux Toolkit and React Query for simpler data handling.',
    ],
    tech: ['React', 'TypeScript', 'React Konva', 'Redux Toolkit', 'React Query'],
  },
  {
    id: 'sundarban',
    role: 'Frontend Developer',
    company: 'Sundarban Courier Service',
    location: 'Dhaka, Bangladesh',
    period: 'Nov 2023 – Jun 2024',
    type: 'Full-time',
    summary: 'Courier booking & tracking',
    bullets: [
      'Implemented real-time parcel tracking with WebSockets and Apollo GraphQL.',
      'Developed a Next.js dashboard with bulk parcel uploads.',
      'Worked with the backend team on API contracts for booking and tracking data.',
    ],
    tech: ['Next.js', 'Apollo GraphQL', 'Socket.IO', 'Material-UI'],
  },
  {
    id: 'deshifarmer',
    role: 'Frontend Developer',
    company: 'Deshifarmer',
    location: 'Dhaka, Bangladesh',
    period: 'Feb 2023 – Nov 2023',
    type: 'Full-time',
    summary: 'Agri-tech admin & e-commerce',
    bullets: [
      'Built reusable React and Next.js components for admin and e-commerce workflows.',
      'Implemented map and chart visualizations of agricultural data trends.',
      'Reduced unnecessary re-renders with Redux and custom hooks.',
    ],
    tech: ['React', 'Next.js', 'Redux', 'Charts & Maps'],
  },
];

/** The most interesting things I've built at work. Company code is private, so each has a small working demo made for this site. */
export const workHighlights: WorkHighlight[] = [
  {
    id: 'flow-builder',
    visual: 'flow',
    company: 'The Red IT',
    title: 'Visual flow builder',
    description:
      'A node-based editor where users create flows for different tasks on a multi-channel messaging platform, by connecting steps on a canvas instead of writing code.',
    points: [
      'Built the flow canvas with React Flow',
      'Flows load and save through GraphQL and REST APIs',
    ],
    tags: ['React Flow', 'TypeScript', 'GraphQL'],
  },
  {
    id: 'document-editor',
    visual: 'document',
    company: 'FairPattern',
    title: 'Document annotation editor',
    description:
      'A canvas-based editor for annotating and editing documents, with a split-screen viewer so users can review and work on documents side by side.',
    points: [
      'Built the annotation and editing canvas with React Konva',
      'Added a split-screen viewer to bring separate workflows into one place',
    ],
    tags: ['React Konva', 'TypeScript', 'Redux Toolkit'],
  },
  {
    id: 'parcel-tracking',
    visual: 'tracking',
    company: 'Sundarban Courier Service',
    title: 'Real-time parcel tracking',
    description:
      'Live parcel status updates for a courier network, plus a Next.js dashboard for booking and bulk parcel uploads.',
    points: [
      'Pushed tracking updates to the UI over WebSockets with Apollo GraphQL',
      'Agreed API contracts with the backend team for booking and tracking data',
    ],
    tags: ['Next.js', 'WebSockets', 'Apollo GraphQL'],
  },
];

/** How AI fits into my work, in three short steps. */
export const aiUse: { title: string; text: string }[] = [
  { title: 'Plan', text: 'I give Claude Code the goal, the ticket and our project conventions.' },
  { title: 'Build', text: 'It handles the repetitive work, while skills, subagents, MCP, hooks and guardrails keep it fast and on track.' },
  { title: 'Review', text: 'I read every change before it goes to the team. The code is still my responsibility.' },
];

/** Quotes I like about building software (and life). Only well-attributed ones. */
export const devQuotes: { text: string; author: string }[] = [
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    author: 'Martin Fowler',
  },
  {
    text: 'Every great developer you know got there by solving problems they were unqualified to solve until they actually did it.',
    author: 'Patrick McKenzie',
  },
  { text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra' },
  { text: 'Make it work, make it right, make it fast.', author: 'Kent Beck' },
  { text: 'Experience is the name everyone gives to their mistakes.', author: 'Oscar Wilde' },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
  },
  { text: 'The best way to predict the future is to invent it.', author: 'Alan Kay' },
  { text: "Programming isn't about what you know; it's about what you can figure out.", author: 'Chris Pine' },
  { text: 'Code is like humor. When you have to explain it, it’s bad.', author: 'Cory House' },
  { text: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
];

/** Names a tool goes by in the `tech` / `techStack` lists, when it isn't its own name. */
const TOOL_ALIASES: Record<string, string[]> = {
  React: ['React 19'],
  'Redux Toolkit': ['Redux'],
  GraphQL: ['Apollo GraphQL'],
  'Apollo Client': ['Apollo GraphQL'],
  'REST APIs': ['REST API'],
  'WebSockets (Socket.IO)': ['Socket.IO'],
};

/** Where a tool shows up in my jobs and side projects. */
export function whereUsed(tool: string) {
  const names = [tool, ...(TOOL_ALIASES[tool] ?? [])];
  const uses = (list: string[]) => list.some((t) => names.includes(t));
  return {
    jobs: experiences.filter((e) => uses(e.tech)),
    projects: projects.filter((p) => uses(p.techStack)),
  };
}

export const education: Education[] = [
  {
    degree: 'B.Sc. in Computer Science',
    institution: 'Bangladesh University of Business & Technology (BUBT)',
    period: '2017 – 2021',
    honors: 'First Class Honors',
  },
];

export const certifications: Certification[] = [
  {
    name: 'Front-End System Design',
    issuer: 'Frontend Masters',
    date: '2026',
    verifyUrl: 'https://static.frontendmasters.com/ud/c/a101d1ca2e/gkuyfreSHY/frontend-system-design-masterdev.pdf',
  },
  {
    name: 'Crash Course on Python',
    issuer: 'Google / Coursera',
    date: '2023',
    verifyUrl: 'https://coursera.org/share/09a4df165e4acc34651c909154bc2777',
  },
  {
    name: 'Data Analysis with Python: Zero to Pandas',
    issuer: 'Jovian',
    date: '2021',
    verifyUrl: 'https://jovian.com/certificate/MFQTINRSGM',
  },
];

export const resumeFileName = 'Alif_Sakib_Frontend_Developer_CV.pdf';
export { default as resumeUrl } from '../../assets/resume/MD. SAKIB HOSSAIN ALIF - Frontend Developer CV.pdf';
