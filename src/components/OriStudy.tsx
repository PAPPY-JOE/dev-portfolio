import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, type To } from 'react-router-dom';
import './ori-study.css';

export function OriStudy({ archive }: { archive: To }) {
  return (
    <article className="ori-study jf-bound" id="top">
      <Link to={archive} className="work-back textlink">
        <ArrowLeft size={17} aria-hidden /> All work
      </Link>
      <header>
        <h1>ÒRÍ</h1>
        <div>
          <p className="eyebrow">Independent concept · Lagos</p>
          <p>Brand identity, packaging and digital design for a shea body care line.</p>
        </div>
      </header>
      <div className="ori-cover">
        <img src="/brand/ori/Signature-Cream.svg" alt="ÒRÍ monogram and wordmark" />
        <img src="/brand/ori/face.jpg" alt="A portrait in the last strip of evening sunlight" />
      </div>
      <section className="ori-chapter">
        <h2>The first mark.</h2>
        <p>In Yorùbá, <span lang="yo">òrí</span> means shea butter. We started with the little curl a finger
          leaves in a fresh jar. We drew the O around it, let the r and i share a stem, then moved
          the dot just off centre.</p>
      </section>
      <div className="ori-diptych">
        <div><img loading="lazy" src="/brand/ori/Monogram-Cocoa.svg" alt="The three letters drawn as one circular mark" /></div>
        <img loading="lazy" src="/brand/ori/Silk.jpg" alt="The gold mark on a wooden jar lid, seen from above" />
      </div>
      <section className="ori-chapter">
        <h2>One line, three heights.</h2>
        <p>On a bathroom shelf you see the lid first. In the shop, the labels face you.
          We put the mark on top and drew a fine line at the same height from the base of
          each bottle and jar. Set them side by side and the line runs across the range.</p>
      </section>
      <img className="ori-box" loading="lazy" src="/brand/ori/box.jpg" alt="The wash, butter and oil nestled in a gift box" />
      <section className="ori-chapter">
        <h2>Last Light.</h2>
        <div>
          <p>Our twenty-second film follows the curve from the first dot to the finished range.
            A chime opens the film. The last of the sun moves across skin, wood and amber glass.</p>
          {import.meta.env.VITE_ORI_LIVE === 'true' && (
            <a className="textlink" href="https://ori.j22studios.com/">
              Explore the concept site <ArrowUpRight size={18} aria-hidden />
            </a>
          )}
        </div>
      </section>
      <video controls playsInline preload="none" width="1088" height="816" poster="/brand/ori/light.jpg"
        aria-label="Last Light, ÒRÍ campaign film with music and no dialogue" src="/brand/ori/last-light.mp4" />
    </article>
  );
}
