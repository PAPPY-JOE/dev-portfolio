export const careersDescription =
  'Apply to join the J22 Studios team for future paid freelance projects in brand design, web design, development and video.';
export const careersEmail = 'careers@j22studios.com';
export const founderEmail = 'joseph@j22studios.com';

export const workDescription =
  'Explore brand identities, websites and digital products by J22 Studios, from the first brief to the finished experience.';

export const founderDescription =
  'Meet Joseph Fatoye, founder of J22 Studios in Lagos. Work directly with Joseph on your brand identity and website, from the first brief to launch.';

export const services = [
  {
    id: 'strategy',
    name: 'Brand strategy',
    text: 'Who are you trying to reach? We work out what your audience cares about, how you stand apart and how to say it in your own voice.',
  },
  {
    id: 'identity',
    name: 'Visual identity',
    text: 'We design the logo, type, colours and imagery that make you recognisable, with a guide your team can use every day.',
  },
  {
    id: 'design',
    name: 'Web design',
    text: 'We map the journey from first visit to enquiry, then build a clickable prototype so you can try it on a phone or a desktop.',
  },
  {
    id: 'development',
    name: 'Development',
    text: 'We build the site and connect it to the tools you use to publish stories, manage enquiries or run your business.',
  },
];

export const artwork: Record<string, string> = {
  ori: '/brand/ori/Silk.jpg',
  valet: '/brand/valet-campaign.webp',
  citi: '/brand/j22-citicompass-property.webp',
  mission: '/brand/j22-missions-aid.webp',
};

export function shareCard(path: string) {
  if (path === '/work/ebb-reed') return {
    image: '/brand/ebb/blue.webp',
    alt: 'The west terrace of the Ebb & Reed lagoon house at dusk.',
  };
  if (path === '/work/ori') return {
    image: '/brand/ori/preview.jpg',
    alt: 'ÒRÍ monogram and wordmark beside a portrait in evening light.',
  };
  return path === '/joseph'
    ? {
        image: '/brand/joseph-j22-preview.jpg',
        alt: 'Joseph Fatoye, founder of J22 Studios, wearing the lime Threshold mark on a black T-shirt.',
      }
    : {
        image: '/brand/j22-preview.jpg',
        alt: 'J22 Studios, a brand and web design studio in Lagos.',
      };
}
