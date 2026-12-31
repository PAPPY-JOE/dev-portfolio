import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { orderedProjects } from '../data/portfolio';
import { artwork, workDescription } from '../data/studio';
import { casePath, getWorkProfile, workCategories } from '../data/work';
import type { Project } from '../types';
import { ProjectLink } from './ProjectLink';
import { PageFrame } from './StudioFrame';
import { StudioSpark } from './StudioBrand';
import { WorkContact } from './StudioWork';
import './work-gallery.css';

function WorkCard({ project, index }: { project: Project; index: number }) {
  const { name, tone, label, colour } = getWorkProfile(project);
  const { search } = useLocation();
  const loading = index === 0 ? 'eager' : 'lazy';
  const screen =
    tone === 'citi'
      ? '/brand/j22-citicompass-home.webp'
      : tone === 'mission'
        ? artwork.mission
        : project.image;
  return (
    <article className={'archive-card archive-' + tone}>
      <ProjectLink
        className="archive-art"
        to={casePath(project)}
        state={{ archiveSearch: search }}
        aria-label={'View ' + name + ' case study'}
        data-cursor="explore"
      >
        <div
          className="gallery-visual"
          style={{ backgroundColor: tone === 'other' ? colour : undefined }}
          aria-hidden="true"
        >
          {(tone === 'citi' || tone === 'valet') && (
            <img className="gallery-photo" src={artwork[tone]} loading={loading} alt="" />
          )}
          {screen && (
            <img
              className={tone === 'ori' || tone === 'ebb' ? 'gallery-photo' : tone === 'valet' ? 'valet-phone' : 'gallery-screen'}
              src={screen}
              loading={loading}
              alt=""
            />
          )}
          {tone === 'ebb' && <img className="ebb-seal" src="/brand/ebb/Emblem-Ivory.svg" alt="" />}
        </div>
        <div className="gallery-copy">
          <p className="gallery-label">{label}</p>
          <h2>{name}</h2>
          <p className="gallery-summary">{project.description}</p>
        </div>
        <span className="gallery-link">
          View case study <ArrowUpRight size={19} aria-hidden />
        </span>
      </ProjectLink>
    </article>
  );
}

export function StudioWorkArchive() {
  const { content } = useContent();
  const [params, setParams] = useSearchParams();
  const projects = orderedProjects(content.projects);
  const categories = workCategories.filter(
    ([key]) => key === 'all' || projects.some((project) => getWorkProfile(project).category === key)
  );
  const requested = params.get('category');
  const filter = categories.some(([key]) => key === requested) ? requested : 'all';
  const visible = projects.filter(
    (project) => filter === 'all' || getWorkProfile(project).category === filter
  );
  const list = params.get('view') === 'list';

  function choose(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <PageFrame title="Selected work" description={workDescription} path="/work">
      <section className="jf-bound archive-intro" id="top" aria-label="Work">
        <h1>
          Selected <em>work.</em>
        </h1>
        <div className="view-switch" role="group" aria-label="Project layout">
          <button aria-label="Gallery view" aria-pressed={!list} onClick={() => choose('view', '')}>
            <LayoutGrid size={19} aria-hidden />
          </button>
          <button aria-label="List view" aria-pressed={list} onClick={() => choose('view', 'list')}>
            <List size={21} aria-hidden />
          </button>
        </div>
        <div className="work-filter" role="group" aria-label="Filter work">
          {categories.map(([key, label]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => choose('category', key === 'all' ? '' : key)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="work-count" role="status">
          <StudioSpark />
          {String(visible.length).padStart(2, '0')} {visible.length === 1 ? 'project' : 'projects'}
        </p>
      </section>
      <section
        className="jf-bound archive-grid"
        data-view={list ? 'list' : 'gallery'}
        aria-label="Case studies"
      >
        {visible.map((project, index) => (
          <WorkCard key={project.id} project={project} index={index} />
        ))}
        {!visible.length && <p>No projects to show yet.</p>}
      </section>
      <WorkContact />
    </PageFrame>
  );
}
