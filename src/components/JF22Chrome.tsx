import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { studioInstagram, studioName } from '../data/siteBrand';
import './jf22-home.css';

const arrow = <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />;
const themeKey = 'jf22-theme';

function readTheme() {
  try {
    return window.localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function JF22Header({ path }: { path?: string }) {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const sync = () => setCompact(window.scrollY > 64);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);

  useEffect(() => setOpen(false), [pathname, hash]);

  useEffect(() => {
    document.documentElement.dataset.jf22Theme = theme;
    try {
      window.localStorage.setItem(themeKey, theme);
    } catch {
      // The current view still works when browser storage is disabled.
    }
  }, [theme]);

  return (
    <header className={'jf22-header' + (compact ? ' jf22-header-compact' : '')}
      onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
      <div className="jf22-navigation">
        <Link className="jf22-wordmark" to="/" aria-label={studioName}>JF22<span>Studios</span></Link>
        <nav className="jf22-desktop-nav" aria-label="Main navigation">
          <Link to={path ? '/work' : '/#work'} aria-current={path === '/work' ? 'page' : undefined}>Work</Link>
          <Link to="/#services">Services</Link>
          <Link to="/joseph" aria-current={path === '/joseph' ? 'page' : undefined}>Studio</Link>
        </nav>
        <div className="jf22-header-actions">
          <button type="button" className="jf22-theme-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
          <Link className="jf22-nav-action" to="/plan">Start a project {arrow}</Link>
          <button type="button" className="jf22-menu-button" aria-expanded={open} aria-controls="jf22-mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
          </button>
        </div>
        <nav className="jf22-mobile-nav" id="jf22-mobile-nav" aria-label="Mobile navigation" hidden={!open}>
          <Link to={path ? '/work' : '/#work'} onClick={() => setOpen(false)}>Work</Link>
          <Link to="/#services" onClick={() => setOpen(false)}>Services</Link>
          <Link to="/joseph" onClick={() => setOpen(false)}>Studio</Link>
          <Link to="/plan" onClick={() => setOpen(false)}>Start a project {arrow}</Link>
        </nav>
      </div>
    </header>
  );
}

export function JF22Footer({ email, admin = false }: { email: string; admin?: boolean }) {
  return (
    <footer className="jf22-footer">
      <div className="jf22-wrap jf22-footer-inner">
        <div><Link className="jf22-wordmark" to="/" aria-label={studioName}>JF22<span>Studios</span></Link><p>Independent design studio in Lagos.</p></div>
        <div><Link to="/work">Work archive {arrow}</Link><a href={studioInstagram}>Instagram {arrow}</a></div>
        <div><a href={`mailto:${email}`}>{email}</a><span>© {new Date().getFullYear()} {studioName}</span>{admin && <Link to="/admin">Admin</Link>}</div>
      </div>
    </footer>
  );
}
