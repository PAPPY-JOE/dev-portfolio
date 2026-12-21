import { useEffect } from 'react';

const origin = 'https://josephfatoye.netlify.app';
const homeTitle = 'Joseph Fatoye | Creative Engineer & Independent Practice';
const homeDescription = 'Brand direction, digital experiences, engineering and independent products by Joseph Fatoye.';
const homeSocialDescription = 'Built to work. Made to feel. Explore brand, product and engineering work by Joseph Fatoye.';

export function useWorkPageMetadata(title?:string, description=homeDescription, path='/') {
  useEffect(()=>{
    const fullTitle=title ? title+' | Joseph Fatoye' : homeTitle;
    document.title=fullTitle;
    const set=(selector:string,value:string)=>{
      const element=document.querySelector<HTMLMetaElement>(selector);
      if(element)element.content=value;
    };
    set('meta[name="description"]',description);
    set('meta[property="og:title"]',fullTitle);
    set('meta[property="og:description"]',title?description:homeSocialDescription);
    set('meta[property="og:url"]',origin+path);
    set('meta[name="twitter:title"]',fullTitle);
    set('meta[name="twitter:description"]',title?description:'Built to work. Made to feel. Explore my selected work.');
    const canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if(canonical)canonical.href=origin+path;
  },[title,description,path]);
}
