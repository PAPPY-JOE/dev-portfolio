import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { studioInstagram, studioName } from '../data/siteBrand';
import './jf22-home.css';

const arrow = <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />;

export function JF22Header({ path }: { path?: string }) {
  return (
    <header className="jf22-header">
      <div className="jf22-wrap jf22-navigation">
        <Link className="jf22-wordmark" to="/" aria-label={studioName}>JF22<span>Studios</span></Link>
        <nav aria-label="Main navigation">
          <Link to={path ? '/work' : '/#work'} aria-current={path === '/work' ? 'page' : undefined}>Work</Link>
          <Link to="/#services">Services</Link>
          <Link to="/joseph" aria-current={path === '/joseph' ? 'page' : undefined}>Studio</Link>
          <Link className="jf22-nav-action" to="/plan">Start a project {arrow}</Link>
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
