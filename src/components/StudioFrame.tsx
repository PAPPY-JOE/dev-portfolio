import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X, ArrowUp } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { useAuth } from '../context/AuthContext';
import { useStudioHeader, useStudioReveals, useStudioTheme } from './StudioMotion';
import { StudioInteractions } from './StudioInteractions';
import { useWorkPageMetadata } from './useWorkPageMetadata';
import './studio.css';
import './studio-motion.css';
import './j22.css';

import { Logo } from './StudioBrand';
import { services } from '../data/studio';

export function ActionContent({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="jf-liquid" aria-hidden="true" />
      <span className="jf-action-label">{children}</span>
      <span className="jf-action-icon">
        <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden />
      </span>
    </>
  );
}

export function Action({ to, children, lime = false }: { to: string; children: ReactNode; lime?: boolean }) {
  return (
    <Link to={to} className={'jf-action' + (lime ? ' lime' : '')}>
      <ActionContent>{children}</ActionContent>
    </Link>
  );
}

function Header({ theme, switchTheme }: ReturnType<typeof useStudioTheme>) {
  const header = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useStudioHeader(header);
  useEffect(() => {
    if (open) dropdown.current?.focus({ preventScroll: true });
  }, [open]);
  const close = () => {
    setExpanded(false);
    setOpen(false);
  };
  useEffect(() => {
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      window.removeEventListener('resize', close);
    };
  }, []);
  return (
    <div
      className="studio-header-shell"
      ref={header}
      data-open={open || expanded}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          (open ? toggle : dropdown).current?.focus();
          close();
        }
      }}
    >
      <header className="jf-nav">
        <Logo />
        <nav id="jf-menu" className={open ? 'is-open' : ''} aria-label="Main navigation">
          <div className="jf-drop">
            <button
              ref={dropdown}
              aria-expanded={expanded}
              aria-controls="jf-options"
              onClick={() => setExpanded(!expanded)}
            >
              Services<sup aria-hidden="true">{services.length}</sup>
            </button>
            <div id="jf-options" hidden={!expanded}>
              {services.map((s) => (
                <Link key={s.id} to={'/#' + s.id}>
                  {s.name}
                  <ArrowUpRight size={18} />
                </Link>
              ))}
              <Link to="/#services">
                All services <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
          <Link to="/work">Work</Link>
          <Link to="/joseph">Studio</Link>
          <Link to="/#faq">FAQs</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
        <div className="jf-tools">
          <button
            aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'}
            onClick={(e) => switchTheme(e.currentTarget)}
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={18} fill="currentColor" />}
          </button>
          <Action to="/plan" lime>
            Start a project
          </Action>
          <button
            ref={toggle}
            className="jf-toggle"
            aria-expanded={open}
            aria-controls="jf-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => {
              setOpen(!open);
              setExpanded(false);
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </div>
  );
}

function Footer() {
  const { content } = useContent();
  const { isAuthenticated } = useAuth();
  return (
    <footer className="jf-footer">
      <div className="jf-bound">
        <div>
          <Logo />
          <p>
            Built to work. Made to feel.
            <br />
            Lagos, Nigeria
          </p>
        </div>
        <div>
          <Link to="/work">All work</Link>
          <Link to="/#services">Services</Link>
          <Link to="/joseph">Meet Joseph</Link>
          {isAuthenticated && <Link to="/admin">Admin</Link>}
        </div>
        <div>
          <Link to="/plan">Start a project</Link>
          <a href={'mailto:' + content.social.email}>{content.social.email}</a>
          <a href="https://www.instagram.com/j22studios/">Instagram ↗</a>
        </div>
        <button onClick={() => window.scrollTo({ top: 0 })} aria-label="Back to top">
          <ArrowUp />
        </button>
        <small>© {new Date().getFullYear()} J22 Studios</small>
      </div>
    </footer>
  );
}

export function PageFrame({
  children,
  title,
  description,
  path = '/',
}: {
  children: ReactNode;
  title?: string;
  description?: string;
  path?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const theme = useStudioTheme();
  const { hash, key } = useLocation();
  const anchorKey = hash ? key : null;
  useStudioReveals(main, path);
  useWorkPageMetadata(title, description, path);
  useEffect(() => {
    const tag = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (tag) tag.content = theme.theme === 'dark' ? '#161714' : '#ffffff';
  }, [theme.theme]);
  useLayoutEffect(() => {
    const target = hash === '#top' ? null : document.getElementById(hash.slice(1));
    if (target) {
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
      main.current?.focus({ preventScroll: true });
    }
  }, [path, hash, anchorKey]);
  return (
    <div ref={root} className="studio combined work-pages jf" data-theme={theme.theme}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter
            id="j22-liquid"
            x="-20%"
            y="-60%"
            width="150%"
            height="220%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </defs>
      </svg>
      <Header {...theme} />
      <main key={path} ref={main} id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <StudioInteractions root={root} blocked={path === '/plan'} contactHref="/#contact" />
    </div>
  );
}
