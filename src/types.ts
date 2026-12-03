export type SkillGroup = 'Languages & Frameworks' | 'State & Data' | 'Interactive UI' | 'Styling' | 'Testing & Tooling';

export interface TechStackItem {
  name: string;
  iconKey: string;
  group: SkillGroup;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  image: string;
  /** Optional tall, full-page screenshot: when set, the card scrolls through it on hover. */
  fullPageImage?: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  keyFeatures: string[];
  architectureNotes?: string;
  interactiveDemoId?: 'analytics' | 'kanban' | 'weather' | 'docucanvas' | 'gift-genie';
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: 'Full-time' | 'Contract';
  summary: string;
  bullets: string[];
  tech: string[];
}

export interface Education {
  degree: string;
  institution: string;
  period: string;
  honors?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  verifyUrl?: string;
}

export interface FocusArea {
  icon: 'canvas' | 'realtime' | 'quality' | 'ai';
  title: string;
  description: string;
  tags: string[];
}

export interface UserProfile {
  name: string;
  formalName: string;
  firstName: string;
  role: string;
  headline: string;
  intro: string;
  location: string;
  currentRole: string;
  isOpenToWork: boolean;
  statusText: string;
  yearsOfExperience: string;
  aboutParagraphs: string[];
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  phone?: string;
}

export interface WorkHighlight {
  id: string;
  visual: 'flow' | 'document' | 'tracking';
  company: string;
  title: string;
  description: string;
  points: string[];
  tags: string[];
}
