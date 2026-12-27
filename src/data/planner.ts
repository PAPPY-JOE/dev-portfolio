export const plannerServices = [
  { title: 'Brand strategy', description: 'Positioning, messaging and creative direction.' },
  { title: 'Visual identity', description: 'Logo, typography, colour and brand guidelines.' },
  { title: 'Web design', description: 'Site planning, UX, interface design and prototyping.' },
  { title: 'Development', description: 'Websites, content management, web apps and integrations.' },
  { title: 'Something else / not sure yet', description: 'Let’s work out where to begin together.' },
] as const;

export const plannerStages = ['Starting from scratch', 'An idea in mind', 'Existing brand or product', 'Ready to improve or rebuild', 'Still exploring'] as const;
export const plannerTimelines = ['As soon as possible', 'Within a month', 'Within 2–3 months', '3+ months', 'Flexible / exploring'] as const;
export const plannerBudgetStates = ['I have a budget in mind', 'I need help defining a budget', 'I’m still exploring'] as const;
export const plannerSteps = ['The project', 'The idea', 'The practical details', 'About you', 'Review'] as const;

export type ProjectBrief = {
  services: string[];
  stage: string;
  organisation: string;
  goal: string;
  audience: string;
  reference: string;
  timeline: string;
  budgetState: string;
  budget: string;
  name: string;
  email: string;
};
export function plannerHref(service?: string) {
  return service && plannerServices.some(item => item.title === service) ? '/plan?' + new URLSearchParams({service}).toString() : '/plan';
}

// Bookmarks from the previous portfolio still open a relevant brief.
const previousServices: Record<string,string> = {
  'Brand & digital presence': 'Brand strategy',
  'Digital products': 'Development',
  'AI & automation': 'Development',
  'Engineering & research': 'Something else / not sure yet',
};
export const emptyBrief = (service?: string | null): ProjectBrief => ({
  services: service && plannerServices.some(item => item.title === service) ? [service] : service && Object.prototype.hasOwnProperty.call(previousServices,service) ? [previousServices[service]] : [], stage: '', organisation: '', goal: '', audience: '', reference: '',
  timeline: '', budgetState: '', budget: '', name: '', email: '',
});

export function validateBriefStep(brief: ProjectBrief, step: number): string {
  if (step === 0 && !brief.services.length) return 'Choose at least one area to explore.';
  if (step === 0 && !plannerStages.some(stage => stage === brief.stage)) return 'Choose the stage your project is at.';
  if (step === 1 && !brief.goal.trim()) return 'Tell me a little about what you want to achieve.';
  if (step === 2 && !plannerTimelines.some(timeline => timeline === brief.timeline)) return 'Choose a timeline, even if you are flexible.';
  if (step === 2 && !plannerBudgetStates.some(state => state === brief.budgetState)) return 'Choose where you are with your budget.';
  if (step === 3 && !brief.name.trim()) return 'Enter your name.';
  if (step === 3 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brief.email.trim())) return 'Enter a valid email address.';
  return '';
}

export const briefSummary = (brief: ProjectBrief) => [
  ['Project interests', brief.services.join(', ')],
  ['Project stage', brief.stage],
  ['Organisation', brief.organisation],
  ['What you want to achieve', brief.goal],
  ['Audience / users', brief.audience],
  ['Inspiration / references', brief.reference],
  ['Ideal timeline', brief.timeline],
  ['Budget', [brief.budgetState, brief.budgetState === plannerBudgetStates[0] ? brief.budget : ''].filter(Boolean).join(' · ')],
  ['Name', brief.name],
  ['Email', brief.email],
].map(([label, value]) => ({ label, value: value.trim() || 'Not provided' }));

export function briefMessage(brief: ProjectBrief) {
  return ['GUIDED PROJECT BRIEF', ...briefSummary(brief).filter(item=>!['Name','Email'].includes(item.label)).map(item => item.label + ': ' + item.value)].join('\n\n');
}
