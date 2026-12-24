/**
 * All site content lives here. Edit this file to update both the home page and /resume.
 * Do not add a phone number: everything in this file is published.
 */

export const person = {
  name: 'Kuah Jian Ho',
  shortName: 'Jian Ho',
  /** The big line under the name on the home page. */
  headline: 'I build web products, from first spark to live site',
  role: 'Frontend software engineer',
  currentWork: 'at a regulated digital assets exchange',
  location: 'Puchong, Selangor',
  email: 'jianho5591@gmail.com',
  linkedin: 'https://www.linkedin.com/in/jhkuah',
  github: 'https://github.com/jhkuah',
  tagline: 'I used to work on burner efficiency. Now I make websites run lean.',
  summary:
    'Frontend software engineer with 3 years of experience building responsive, accessible web applications. Currently at a regulated digital assets exchange, and I have taken on freelance web projects. Focused on performance, accessibility and SEO.',
};

export interface Link {
  label: string;
  href: string;
  /** Screenshot file name in src/assets/work, without extension. */
  shot: string;
}

export interface Work {
  id: string;
  name: string;
  status: string;
  /** Personal projects also get their own section on /resume. */
  personal?: boolean;
  summary: string;
  points: string[];
  /** Skill ids from `skillGroups`. Only list skills the resume ties to this work. */
  skills: string[];
  links: Link[];
}

/** In the order the home page shows them. */
export const work: Work[] = [
  {
    id: 'exchange',
    name: 'Regulated digital assets exchange',
    status: 'Current job',
    summary: 'The core web product, plus its marketing and landing pages.',
    points: [
      'Led the Vue 2 to Vue 3 migration.',
      'Integrated a feature flag system for controlled rollouts.',
      'Took ownership of the main web product revamp, from planning through implementation.',
    ],
    skills: ['vue', 'typescript', 'tailwind', 'astro'],
    links: [],
  },
  {
    id: 'last-rep-standing',
    name: 'Last Rep Standing',
    status: 'Personal project',
    personal: true,
    summary:
      'A weekly boss fight powered by your real gym workouts. The boss is picked from how you train, and every set you log in the Hevy app hits him.',
    points: [
      'Built the whole thing with Nuxt, TypeScript, Tailwind CSS and Postgres: game rules, pixel art, Hevy sign-in and live workout sync.',
      'Made for the Hevy Labs competition. The demo needs no account.',
    ],
    skills: ['vue', 'typescript', 'tailwind', 'vitest'],
    links: [
      {
        label: 'Visit Last Rep Standing',
        href: 'https://lastrepstanding.jhkuah.com',
        shot: 'last-rep-standing',
      },
    ],
  },
  {
    id: 'cutilah',
    name: 'Cutilah',
    status: 'Personal project',
    personal: true,
    summary:
      'A leave planner for Malaysia. It finds the fewest annual leave days that buy the longest breaks.',
    points: [
      'Covers public holidays for every state and federal territory, and exports plans to your calendar.',
      'Built with React and Tailwind CSS.',
    ],
    skills: ['tailwind'],
    links: [{ label: 'Visit Cutilah', href: 'https://cutilah.pages.dev', shot: 'cutilah' }],
  },
  {
    id: 'storefront',
    name: 'E-commerce storefront',
    status: 'In development',
    summary: 'An Astro storefront on MedusaJS, as a Shopify alternative.',
    points: ['Custom affiliate tracking and loyalty features.'],
    skills: ['astro', 'medusa'],
    links: [],
  },
];

export interface Skill {
  id: string;
  name: string;
  note?: string;
}

export interface SkillGroup {
  name: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'Frontend',
    skills: [
      { id: 'vue', name: 'Vue 3' },
      { id: 'pinia', name: 'Pinia' },
      { id: 'astro', name: 'Astro' },
      { id: 'typescript', name: 'TypeScript' },
      { id: 'tailwind', name: 'Tailwind CSS' },
    ],
  },
  {
    name: 'Build and tooling',
    skills: [
      { id: 'vite', name: 'Vite' },
      { id: 'cicd', name: 'CI/CD', note: 'CI/CD and automation' },
    ],
  },
  {
    name: 'AI tools',
    skills: [{ id: 'claude-code', name: 'Claude Code', note: 'AI-assisted development' }],
  },
  {
    name: 'Testing',
    skills: [{ id: 'vitest', name: 'Vitest' }],
  },
  {
    name: 'Backend and CMS',
    skills: [
      { id: 'strapi', name: 'Strapi' },
      { id: 'medusa', name: 'MedusaJS' },
      { id: 'laravel', name: 'Laravel' },
    ],
  },
];

export interface Role {
  id: string;
  title: string;
  place: string;
  dates: string;
  /** Short version for the home page. */
  brief: string;
  /** Replaces `brief` in the education list on /resume. */
  resumeBrief?: string;
  /** Full bullet points for /resume. Roles without them are listed as education there. */
  points: string[];
  skills: string[];
  /** Roles that share a stage ran at the same time and sit side by side. */
  stage: number;
  /** The main job of its stage. It comes first of those held at the same time. */
  leads?: boolean;
}

/** Oldest first. Both pages show them the other way round. */
export const experience: Role[] = [
  {
    id: 'utp',
    title: 'Bachelor of Engineering, Chemical Engineering',
    place: 'Universiti Teknologi PETRONAS',
    dates: '2016 – 2020',
    brief: 'CGPA 3.13 out of 4.0.',
    points: [],
    skills: [],
    stage: 1,
  },
  {
    id: 'top-glove',
    title: 'Engineer (R&D and Data Analysis)',
    place: 'Top Glove Corporation',
    dates: 'May 2021 – Apr 2023',
    brief:
      'Worked on burner fuel efficiency, such as drying oven humidity reduction. Built an Excel dashboard tracking team performance.',
    points: [
      'Worked on burner fuel efficiency projects, such as drying oven humidity reduction.',
      'Built an Excel dashboard tracking team performance and helped optimise data collection.',
    ],
    skills: [],
    stage: 2,
  },
  {
    id: 'k-youth',
    title: 'Certified Associate in Front-end Development',
    place: 'K-Youth Development Programme, TalentLabs and Khazanah Nasional',
    dates: 'Aug 2023 – Nov 2023',
    brief: 'Moved into frontend development, with a focus on React.',
    resumeBrief: 'Focused on React.',
    points: [],
    skills: [],
    stage: 3,
  },
  {
    id: 'bixtech',
    title: 'Web Development Intern',
    place: 'Bixtech Solution PLT',
    dates: 'Sep 2023 – Nov 2023',
    brief: 'Built frontend features and forms for a property platform.',
    points: [
      'Built frontend features and forms for a property platform (PHP, Laravel, Bootstrap, jQuery).',
      'Resolved client-reported issues and added new features.',
    ],
    skills: ['laravel'],
    stage: 3,
  },
  {
    id: 'exchange',
    title: 'Frontend Software Engineer',
    place: 'Regulated Digital Assets Exchange, Kuala Lumpur (on-site)',
    dates: 'Jan 2024 – Present',
    brief:
      'Took ownership of the main web product revamp, led the Vue 3 migration, and mentor junior developers and interns.',
    points: [
      'Work on the core web product: feature development, UI/UX improvements and architecture decisions, using Vue 3, TypeScript and Tailwind CSS.',
      'Led the Vue 2 to Vue 3 migration and integrated a feature flag system for controlled rollouts.',
      'Took ownership of the main web product revamp, from planning through implementation.',
      'Build marketing and landing pages with Astro.',
      'Mentor junior developers and interns joining the department.',
    ],
    skills: ['vue', 'typescript', 'tailwind', 'astro'],
    stage: 4,
    leads: true,
  },
  {
    id: 'freelance',
    title: 'Freelance Web Developer',
    place: 'Self-employed',
    dates: 'Aug 2025 – Present',
    brief: 'Build and optimise websites with Astro, Strapi and MedusaJS, including performance audits.',
    points: [
      'E-commerce storefront (in development): Astro storefront on MedusaJS as a Shopify alternative, with custom affiliate tracking and loyalty features.',
      'Build and optimise websites with Astro, Strapi and MedusaJS, including performance audits.',
    ],
    skills: ['astro', 'strapi', 'medusa'],
    stage: 4,
  },
];

/** Newest first. Of roles held at the same time, the leading one comes first. */
export function newestFirst(roles: Role[] = experience): Role[] {
  return [...roles]
    .reverse()
    .sort((a, b) => b.stage - a.stage || Number(b.leads ?? false) - Number(a.leads ?? false));
}

/** Jobs for /resume, which lists education separately. */
export function jobsForResume(roles: Role[] = experience): Role[] {
  return newestFirst(roles).filter((role) => role.points.length > 0);
}

/** A skill with its note, unless the note already says the name. */
export function skillLabel({ name, note }: Skill): string {
  if (!note) return name;
  return note.startsWith(name) ? note : `${name} (${note})`;
}

/** Where a skill was used, for the skills list on the home page. */
export interface SkillUse {
  label: string;
  href: string;
}

export function workForSkill(id: string): Work[] {
  return work.filter((item) => item.skills.includes(id));
}

export function usesOfSkill(id: string): SkillUse[] {
  const fromWork = workForSkill(id).map((item) => ({ label: item.name, href: `#${item.id}` }));
  if (fromWork.length > 0) return fromWork;
  return experience
    .filter((role) => role.skills.includes(id))
    .map((role) => ({ label: `${role.title}, ${role.place}`, href: `#role-${role.id}` }));
}
