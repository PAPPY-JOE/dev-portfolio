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
        <p>A stroke from the E passes through the R like a ripple. We placed the sun just above it, then tried the initials on a brass key small enough to sit in the palm of a hand.</p>
      </section>
      <div className="ebb-objects">
        <div><img src="/brand/ebb/Emblem-Mangrove.svg" alt="ER monogram with a ripple and a low sun" /></div>
        <div><img className="ebb-brass" src="/brand/ebb/key.webp" alt="A brass room key engraved with the monogram and 03" loading="lazy" /></div>
      </div>
      <section className="ebb-text">
        <h2>Checking in.</h2>
        <p>We imagined arriving by water. The bronze letters at the gate cast long shadows. Upstairs, the same shapes appear in green ink on a welcome envelope and in ivory on the bottles by the bath.</p>
      </section>
      <div className="ebb-pair">
        <img src="/brand/ebb/welcome.webp" width="1536" height="1024" alt="Welcome stationery in green and ivory on a teak table" loading="lazy" />
        <img src="/brand/ebb/applications.webp" width="1536" height="1024" alt="Bronze entry sign and the body wash and body milk bottles" loading="lazy" />
      </div>
      <section className="ebb-text">
        <h2>From day to dusk.</h2>
        <p>We kept the camera on the west terrace and let the light tell the story. Drag the divider to see the lamps come on as the sun leaves the water.</p>
      </section>
      <div className="ebb-light">
        <img src="/brand/ebb/blue.webp" loading="lazy" alt="West terrace at dusk" />
        <img src="/brand/ebb/day.webp" loading="lazy" alt="West terrace in daylight" style={{ clipPath: 'inset(0 ' + (100 - day) + '% 0 0)' }} />
        <span style={{ left: 'clamp(25px, ' + day + '%, calc(100% - 25px))' }}><MoveHorizontal aria-hidden /></span>
        <input type="range" min="0" max="100" value={day} aria-label="Compare daylight with dusk" aria-valuetext={day + '% daylight'} onChange={e => setDay(e.target.valueAsNumber)} />
      </div>
      <section className="ebb-text">
        <h2>Stay a little longer.</h2>
        <div>
          <p>Explore the rooms, choose a table and save an itinerary. This is a fictional house. It takes no bookings.</p>
          <a className="textlink ebb-visit" href="/brand/ebb/house/">Explore the Lagoon House <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </article>
  );
}
