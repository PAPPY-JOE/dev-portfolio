import { useState } from 'react';
import { ArrowLeft, MoveHorizontal } from 'lucide-react';
import { Link, type To } from 'react-router-dom';
import './ebb-study.css';

export function EbbStudy({ archive }: { archive: To }) {
  const [day, setDay] = useState(55);
  return (
    <article className="ebb-study jf-bound" id="top">
      <Link to={archive} className="work-back textlink">
        <ArrowLeft size={17} aria-hidden /> All work
      </Link>
      <header>
        <h1>Ebb &amp; Reed</h1>
        <div>
          <p className="eyebrow">Independent concept · Lagos</p>
          <p>Identity and website for an imagined guest house on the edge of Lagos Lagoon.</p>
        </div>
      </header>
      <figure className="ebb-opening">
        <img src="/brand/ebb/lagoon.webp" alt="The sun setting over the lagoon from the veranda" />
        <img src="/brand/ebb/Signature-Ivory.svg" alt="Ebb and Reed, Lagoon House" />
      </figure>
      <section className="ebb-text">
        <h2>A mark for the house.</h2>
        <p>We drew the lower arm of the E as a ripple that runs beneath the R. Two reed leaves and a low sun sit above the letters. On a room key, the initials carry the whole identity.</p>
      </section>
      <div className="ebb-objects">
        <div><img src="/brand/ebb/Emblem-Mangrove.svg" alt="ER monogram with the sun above a pair of reeds and a ripple below" /></div>
        <div className="ebb-desk">
          <div className="ebb-key">
            <span className="ebb-ring" />
            <img src="/brand/ebb/Emblem-Mangrove.svg" alt="Room key fob" />
            <span>03</span>
          </div>
        </div>
      </div>
      <section className="ebb-text">
        <h2>From day to dusk.</h2>
        <p>We kept the camera on the west terrace and let the light tell the story. Drag the divider to see the lamps come on as the sun leaves the water.</p>
      </section>
      <div className="ebb-light">
        <img src="/brand/ebb/blue.webp" loading="lazy" alt="West terrace at dusk" />
        <img src="/brand/ebb/day.webp" loading="lazy" alt="West terrace in daylight" style={{ clipPath: 'inset(0 ' + (100 - day) + '% 0 0)' }} />
        <span style={{ left: day + '%' }}><MoveHorizontal aria-hidden /></span>
        <input type="range" min="0" max="100" value={day} aria-label="Compare daylight with dusk" aria-valuetext={day + '% daylight'} onChange={e => setDay(e.target.valueAsNumber)} />
      </div>
    </article>
  );
}
