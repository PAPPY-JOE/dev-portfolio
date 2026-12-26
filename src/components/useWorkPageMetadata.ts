import { useEffect } from 'react';
import { personalTitle, siteOrigin, studioDescription, studioHomeTitle, studioName } from '../data/siteBrand';

export function useWorkPageMetadata(title?: string, description = studioDescription, path = '/') {
  useEffect(() => {
    const personal = path === '/joseph';
    const brand = personal ? 'Joseph Fatoye' : studioName;
    const fullTitle = title ? title + ' | ' + brand : personal ? personalTitle : studioHomeTitle;
    const socialFile = personal ? '/social-preview-v2.jpg' : '/brand/jf22-social.jpg';
    const socialBase = /--[^.]+\.netlify\.app$/.test(window.location.hostname) ? window.location.origin : siteOrigin;
    const imageAlt = personal ? 'Joseph Fatoye, creative engineer.' : 'JF22 Studios. Brand and web for specialist firms.';
    document.title = fullTitle;

    const set = (selector: string, value: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) element.content = value;
    };
    set('meta[name="description"]', description);
    set('meta[property="og:site_name"]', brand);
    set('meta[property="og:title"]', fullTitle);
    set('meta[property="og:description"]', description);
    set('meta[property="og:url"]', siteOrigin + path);
    set('meta[property="og:image"]', socialBase + socialFile);
    set('meta[property="og:image:alt"]', imageAlt);
    set('meta[name="twitter:title"]', fullTitle);
    set('meta[name="twitter:description"]', description);
    set('meta[name="twitter:image"]', socialBase + socialFile);
    set('meta[name="twitter:image:alt"]', imageAlt);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = siteOrigin + path;
  }, [title, description, path]);
}
