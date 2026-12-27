import type { Project, ProjectNotes, SiteContent } from '../types';
import { initialContent } from './initialContent';

export const researchUrl = 'https://pappy-joe.github.io/engineering/';
export const projectKey = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, '');

export const projectNotes: Record<string, ProjectNotes> = {
  valet: {
    role: 'Solo founder and developer', status: 'Working pilot',
    problem: 'Help people plan a working week from the clothes they already own, including what is actually ready to wear.',
    decisions: ['Made photos and editable reference pieces two ways to build a usable wardrobe.', 'Kept outfit plans separate from actual wear, with availability and laundry represented explicitly.', 'Used dressing preferences and a deterministic planner, then simplified swapping and mobile day editing.'],
    outcome: 'A working web pilot for wardrobe entry, planning, editing and wear recording.',
  },
  citicompassdevelopmentsplatform: {
    role: 'Software engineer, contract', status: 'Client platform',
    problem: 'Connect a public property website with the tools needed to manage listings, enquiries and content.',
    decisions: ['Built the responsive website alongside the administrative experience.', 'Connected authentication, database and media workflows through Supabase.', 'Brought lead capture, notes, pipeline tracking and content management into the administrative workspace.'],
    outcome: 'Delivered the property website and its administrative workflows, covering public presentation and internal operations.',
  },
  missionsaidinternational: {
    role: 'Website and dashboard developer', status: 'Organisation website',
    problem: 'Give an organisation a clear public website and a practical way to keep its content up to date.',
    decisions: ['Built a multi-page React website and a Firebase-backed content dashboard.', 'Designed publishing controls so non-technical staff can manage content.'],
    outcome: 'A public website with an administrative workflow for content updates.',
  },
  nursenaija: {
    role: 'Prototype developer', status: 'Prototype',
    problem: 'Explore more accessible multilingual communication interfaces for healthcare settings.',
    decisions: ['Built the interface and state-driven communication flows in React.', 'Kept the project framed as a prototype whose capabilities need further evaluation.'],
    outcome: 'A software prototype for demonstration and further evaluation.',
  },
  bxpense: {
    role: 'Frontend lead, student team', status: 'University side project',
    problem: 'Explore expense tracking with university roommates.',
    decisions: ['Built transaction views, dashboards and multi-currency interface flows.'],
    outcome: 'A student side project, rather than a previous startup I founded.',
  },
};

function refreshAboutBio(bio: string) {
  const previousBio = "I’m Joseph Fatoye, a mechatronics engineering graduate, independent builder and lifelong learner. I like making the complicated feel simple, whether that means a digital product, a website or an intelligent system.\n\nWhat connects my work is a curiosity about people, technology and the things we can make possible when the two meet.";
  const previousStudioBio = "I’m the founder of J22 Studios and a mechatronics engineer. I lead brand and website projects in Lagos. I work directly with clients to define the brief, guide design decisions and see each project through to launch.\n\nI’m interested in what happens on both sides of a website. For CitiCompass, that meant making it easy to explore a property and giving the team a way to follow up on each enquiry.";
  if (bio === previousStudioBio || bio === previousBio || bio.startsWith('I am a Frontend Engineer with 5+ years') ||
      bio.startsWith('I’m a software engineer with a mechatronics background. I work across interfaces')) {
    return initialContent.about.bio;
  }
  return bio.replace(/\bJF22 Studios\b/g, 'J22 Studios').replace(/mechatronics (?:engineering )?graduate\b/gi, 'mechatronics engineer');
}

const previousPortraits = {
  hero: ['/explorations/portraits/joseph-navy.webp', 'https://avatars.githubusercontent.com/u/65419351?v=4'],
  about: [
    '/explorations/portraits/joseph-studio.webp',
    'https://res.cloudinary.com/dkjucbdpq/image/upload/v1770026629/yxpig1jdzzd6baa5gkbx.jpg',
  ],
};

function refreshPortrait(section: keyof typeof previousPortraits, image: string) {
  return !image || previousPortraits[section].includes(image) ? initialContent[section].profileImage : image;
}

const legacyHero = [
  'I build web products that make complex workflows easier to use, from public websites to the systems behind them. My work spans React, TypeScript and full-stack application development.',
  'Frontend Engineer with 5+ years of experience building and maintaining production React applications, including SaaS-style platforms and internal admin dashboards.',
  'I am a Software Engineer focused on building full-stack web platforms and intelligent systems. My experience spans React, TypeScript, Supabase, state management, and scalable admin architectures, with additional interests in robotics, computer vision, and AI-driven products. I enjoy designing reliable user experiences and turning complex workflows into usable digital systems.',
];

// Present the refresh with existing published CMS data. No database migration or
// write is performed; later custom copy and unpublished projects stay intact.
export function refreshPortfolioContent(saved: SiteContent): SiteContent {
  const projects = saved.projects.map(project => {
    const key = projectKey(project.title);
    if (key === 'valet' && project.fullDescription === 'Valet helps people add a usable wardrobe, plan outfits for the week, make swaps and record what they actually wore. I lead the product and technical development as a solo founder, using AI coding tools for implementation and review.') {
      const current = initialContent.projects.find(p => p.id === 'valet');
      return current ? { ...project, fullDescription: current.fullDescription } : project;
    }
    if (key === 'citicompassdevelopmentsplatform') {
      const current = initialContent.projects.find(p => projectKey(p.title) === key);
      const oldSummary = project.description === 'Full-stack luxury real estate website with integrated CRM, lead pipeline, analytics dashboard, content management, and media administration.';
      return { ...project, description: oldSummary && current ? current.description : project.description, links: { ...project.links, demo: project.links.demo.replace(/^http:\/\/citicompass\.netlify\.app/, 'https://citicompass.netlify.app') } };
    }
    if (key === 'missionsaidinternational' && project.description === 'CMS-Driven NGO Platform with admin dashboard.') {
      const current = initialContent.projects.find(p => projectKey(p.title) === key);
      return current ? { ...project, description: current.description } : project;
    }
    if (key === 'bxpense' && project.description === 'SaaS-style expense tracking application.') {
      const current = initialContent.projects.find(p => projectKey(p.title) === key);
      return current ? { ...project, description: current.description, fullDescription: current.fullDescription } : project;
    }
    if (key === 'nursenaija' && project.description === 'Offline Multilingual Healthcare Triage App.') {
      const current = initialContent.projects.find(p => projectKey(p.title) === key);
      return current ? { ...project, description: current.description, fullDescription: current.fullDescription } : project;
    }
    return project;
  });
  const hasValet = projects.some(project => projectKey(project.title) === 'valet');
  const valet = initialContent.projects.find(project => project.id === 'valet');
  const founderRole = initialContent.experience.find(job => job.id === 'valet-founder');
  const experience = saved.experience.map(job => {
    if (job.id !== 'valet-founder' || !founderRole) return job;
    return {
      ...job,
      description: job.description === 'Leading the product and technical development of a wardrobe-planning web pilot.' ? founderRole.description : job.description,
      achievements: job.achievements.map(text => text === 'Iterating on setup, mobile interactions and recommendation quality using feedback and testing.' ? 'Refined setup, mobile interactions and recommendation quality through feedback and testing.' : text),
    };
  });
  return {
    ...saved,
    hero: {
      ...saved.hero,
      title: ['Frontend Engineer', 'Software Engineer'].includes(saved.hero.title) ? initialContent.hero.title : saved.hero.title,
      location: ['Remote', 'NG (Remote)', 'Lagos, Nigeria'].includes(saved.hero.location) ? initialContent.hero.location : saved.hero.location,
      subtitle: ['Useful software. Built with care.', 'Building accessible, pixel-perfect web experiences', 'Turning complex workflows into usable digital systems.'].includes(saved.hero.subtitle) ? initialContent.hero.subtitle : saved.hero.subtitle,
      bio: legacyHero.includes(saved.hero.bio) ? initialContent.hero.bio : saved.hero.bio,
      profileImage: refreshPortrait('hero', saved.hero.profileImage),
    },
    about: {
      ...saved.about,
      profileImage: refreshPortrait('about', saved.about.profileImage),
      bio: refreshAboutBio(saved.about.bio),
    },
    projects: hasValet || !valet ? projects : [valet, ...projects],
    experience: !founderRole || experience.some(job => projectKey(job.company) === 'valet') ? experience : [founderRole, ...experience],
  };
}

// Fingerprints of the withheld project's legacy identifiers keep the client's
// identifying text out of the public bundle. This only governs presentation.
const withheldKeys = new Set([139002178, 3604135681, 1480639981, 1880494171, 2550179198, 3943461150]);
function isForthcomingProject(project: Project) {
  return [project.id, project.title, project.filename, project.image, project.links.demo, project.links.repo].some(value => {
    let hash = 2166136261;
    for (const character of projectKey(value || '')) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
    return withheldKeys.has(hash >>> 0);
  });
}

export function orderedProjects(projects: Project[]) {
  const order = ['citicompassdevelopmentsplatform', 'missionsaidinternational', 'valet', 'nursenaija'];
  const priority = (project: Project) => {
    const key = projectKey(project.title), index = order.indexOf(key);
    return index >= 0 ? index : key === 'bxpense' ? 6 : 5;
  };
  // Keep the pre-launch project out of every public project list, even when
  // an older CMS document contains a published copy.
  return projects.filter(project => project.published && !isForthcomingProject(project)).slice().sort((a, b) => priority(a) - priority(b));
}
