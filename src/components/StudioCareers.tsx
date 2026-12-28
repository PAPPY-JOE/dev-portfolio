import { ArrowUpRight } from 'lucide-react';
import { careersDescription, careersEmail } from '../data/studio';
import { PageFrame } from './StudioFrame';
import { StudioMascot } from './StudioBrand';
import './studio-careers.css';

const disciplines = [
  ['Brand design', 'Visual identities, typography and brand guidelines'],
  ['Web design', 'User journeys, interfaces and interactive prototypes'],
  ['Web development', 'Responsive websites, content management and integrations'],
  ['Video and motion', 'Video editing, motion graphics and social content'],
];

export function StudioCareers() {
  return (
    <PageFrame path="/careers" title="Join the team" description={careersDescription}>
      <section className="jf-bound jf-careers">
        <div className="careers-intro">
          <div>
            <p className="jf-label">Careers</p>
            <h1>There’s always room for <em>exceptional people.</em></h1>
            <p>Think you’d be a great fit? We’re welcoming applications for future paid projects.
              There’s no immediate opening or guarantee of work.</p>
            <a className="jf-action lime" href="#apply">
              Apply to join us <ArrowUpRight size={18} aria-hidden />
            </a>
          </div>
          <StudioMascot />
        </div>
        <h2>Who we’d like to meet</h2>
        <ul>
          {disciplines.map(([role, work]) => (
            <li key={role}><h3>{role}</h3><p>{work}</p></li>
          ))}
        </ul>
        <div className="careers-apply" id="apply">
          <h2>Show us your work.</h2>
          <div>
            <p>Send two links and tell us what you did on each project. Include your speciality,
              usual rates and how much notice you need. Please leave out confidential work.</p>
            <p>Let us know if we may keep your details for six months to contact you about matching briefs.
              You can ask us to remove them at any time.</p>
            <p>We agree the scope, fee and payment dates in writing before work begins. No unpaid tests.</p>
            <a className="jf-quiet" href={'mailto:' + careersEmail + '?subject=J22%20application'}>
              {careersEmail} <ArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
