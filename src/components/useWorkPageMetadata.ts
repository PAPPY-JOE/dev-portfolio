import { useEffect } from 'react';

const origin = 'https://josephfatoye.netlify.app';
const homeTitle = 'JF22 Studios | Brand and Web Design in Lagos';
const homeDescription =
  'An independent brand and web design studio in Lagos, Nigeria. Founded by Joseph Fatoye. Explore our work or start a project.';

export function useWorkPageMetadata(title?: string, description = homeDescription, path = '/') {
  useEffect(() => {
    const fullTitle = title ? title + ' | JF22 Studios' : homeTitle;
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
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = origin + path;
  }, [title, description, path]);
}
