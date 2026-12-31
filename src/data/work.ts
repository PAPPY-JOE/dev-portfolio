import type { Project } from '../types';
import { orderedProjects, projectKey, projectNotes } from './portfolio';

export type WorkCategory = 'brand' | 'website' | 'product' | 'other';
export type WorkProfile = {
  slug: string;
  name: string;
  category: WorkCategory;
  label: string;
  tone: string;
  colour: string;
  headline: string;
  context: string;
  approach: { title: string; description: string }[];
  flow: { title: string; description: string }[];
  flowTitle: string;
  result: string;
  scope: string;
};

const profiles: Record<string, WorkProfile> = {
  citicompassdevelopmentsplatform: {
    slug: 'citicompass', name: 'CitiCompass', category: 'website', label: 'Website · Business platform', tone: 'citi', colour: '#c0ccd2',
    headline: 'A property website and the business systems behind it.',
    context: 'A property platform has two audiences: people exploring developments and the team responsible for listings, enquiries and follow-up. The challenge was to bring both into one connected digital experience, with a public-facing site and a useful administrative workspace.',
    approach: [
      {title: 'Make property information easy to explore.', description: 'Designed responsive public property pages to present information clearly, with a route from the showcase to an enquiry.'},
      {title: 'Connect enquiries with internal work.', description: 'Implemented lead capture, pipeline tracking, notes and activity records so the team could work with enquiries within the administrative dashboard.'},
      {title: 'Give the team control of its content.', description: 'Connected authentication, role-based access, listing management and media workflows through Supabase. Search, filtering and analytics supported day-to-day administration.'},
    ],
    flowTitle: 'One experience, two sides.',
    flow: [{title:'Explore',description:'Public property showcase'}, {title:'Enquire',description:'Lead capture and customer interest'}, {title:'Manage',description:'Listings, enquiries and internal records'}],
    result: 'Delivered a public property website alongside an administrative application for managing listings, content and enquiries. The project brought interface design and full-stack engineering together in a single business platform.',
    scope: 'Responsive web design and development · Admin dashboard · CRM workflows · Authentication and content management',
  },
  missionsaidinternational: {
    slug: 'missions-aid-international', name: 'Missions Aid International', category: 'website', label: 'Website · Publishing tools', tone: 'mission', colour: '#d8cab8',
    headline: 'A clearer digital home for a faith-based organisation.',
    context: 'The organisation needed a public website to communicate its work and a practical way for staff to maintain its content. The site had to make the organisation easy to understand while keeping the publishing process manageable.',
    approach: [
      {title: 'Make the mission visible.',description:'Built a multi-page React website to give the organisation a coherent public presence and clear navigation.'},
      {title: 'Make updates manageable.',description:'Developed an administrative workspace backed by Firebase, with content abstraction and publishing controls for staff.'},
      {title: 'Keep publishing flexible.',description:'Connected external media and publish/unpublish workflows so content could be managed without changing the website code.'},
    ],
    flowTitle: 'From content to a public story.',
    flow: [{title:'Prepare',description:'Manage content and media'}, {title:'Publish',description:'Choose what appears on the site'}, {title:'Share',description:'Visitors explore the organisation’s work'}],
    result: 'A public organisation website and a lightweight content administration workflow, designed to make future updates accessible to non-technical staff.',
    scope: 'Multi-page website · Content management · Publishing workflows · Firebase integration',
  },
  valet: {
    slug:'valet', name:'Valet', category:'product', label:'Independent product · Founder', tone:'valet', colour:'#d3d4ca',
    headline:'Getting dressed, thoughtfully.',
    context:'Planning an outfit is more complicated than simply combining clothing. People have preferences, changing plans and items that may not be available. Valet explores how a digital wardrobe could help make those everyday decisions easier.',
    approach:[
      {title:'Make a wardrobe usable.',description:'Designed two routes for entering clothes: photos and editable reference pieces, so planning can begin with a usable representation of what someone owns.'},
      {title:'Respect real-life constraints.',description:'Modelled availability, laundry and dressing preferences. A deterministic planner produces outfit suggestions while keeping those constraints visible.'},
      {title:'Separate plans from real life.',description:'Implemented outfit swaps and daily editing, with planned outfits and actual wear stored separately so changes could be recorded without losing the distinction.'},
    ],
    flowTitle:'An everyday decision, made clearer.',
    flow:[{title:'Add',description:'Build a digital wardrobe'}, {title:'Plan',description:'Choose outfits for the week'}, {title:'Wear',description:'Record what actually happened'}],
    result:'Developed a working web pilot for wardrobe entry, weekly planning, outfit changes and actual-wear records. Presented as an independent product study while active development is paused.',
    scope:'Product direction · Interaction design · Full-stack web development · Wardrobe planning logic',
  },
};

export const workCategories = [
  ['all','All work'], ['brand','Brand identity'], ['website','Websites'], ['product','Digital products'], ['other','Other work'],
] as const;

export function getWorkProfile(project: Project): WorkProfile {
  if (project.id === 'ebb-reed') return {
    slug: project.id, name: project.title, category: 'brand', tone: 'ebb', colour: '#113b32',
    label: 'Hospitality identity · Independent concept', headline: project.description, context: project.fullDescription,
    approach: [], flowTitle: '', flow: [], result: '', scope: project.features.join(' · '),
  };
  if (project.id === 'ori') return {
    slug: 'ori', name: project.title, category: 'brand', tone: 'ori', colour: '#35180f',
    label: 'Brand identity · Independent concept', headline: project.description, context: project.fullDescription,
    approach: [], flowTitle: '', flow: [], result: '', scope: project.features.join(' · '),
  };
  return profiles[projectKey(project.title)] ?? {
    slug: 'project-' + encodeURIComponent(project.id), name: project.title, category: 'other', label: 'Selected work', tone: 'other', colour: '#d2d7bf',
    headline: project.description, context: projectNotes[projectKey(project.title)]?.problem ?? project.fullDescription,
    approach: (projectNotes[projectKey(project.title)]?.decisions ?? project.features).map((description,index) => ({title: 'Detail ' + (index+1),description})),
    flow: [], flowTitle: '', result: projectNotes[projectKey(project.title)]?.outcome ?? '', scope: '',
  };
}

export const casePath = (project: Project) => '/work/' + getWorkProfile(project).slug;

// All public routes resolve against the same published, privacy-filtered list as the homepage.
export function findPublicCase(projects: Project[], slug: string | undefined) {
  return orderedProjects(projects).find(project => {
    const value = getWorkProfile(project).slug;
    return value === slug || decodeURIComponent(value) === slug;
  });
}
