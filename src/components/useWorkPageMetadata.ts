import { useEffect } from 'react';
import { shareCard } from '../data/studio';

const origin = 'https://josephfatoye.netlify.app';
const homeTitle = 'J22 Studios | Brand and Web Design in Lagos';
const homeDescription =
  'An independent brand and web design studio in Lagos, Nigeria. Founded by Joseph Fatoye. Explore our work or start a project.';

export function useWorkPageMetadata(title?: string, description = homeDescription, path = '/') {
  useEffect(() => {
    const fullTitle = title ? title + ' | J22 Studios' : homeTitle;
    document.title = fullTitle;
    const set = (selector: string, value: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) element.content = value;
    };
    set('meta[name="description"]', description);
    set('meta[property="og:title"]', fullTitle);
    set('meta[property="og:description"]', description);
    set('meta[property="og:url"]', origin + path);
    set('meta[name="twitter:title"]', fullTitle);
    set('meta[name="twitter:description"]', description);
    const card = shareCard(path);
    set('meta[property="og:image"]', origin + card.image);
    set('meta[property="og:image:alt"]', card.alt);
    set('meta[name="twitter:image"]', origin + card.image);
    set('meta[name="twitter:image:alt"]', card.alt);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = origin + path;
  }, [title, description, path]);
}
