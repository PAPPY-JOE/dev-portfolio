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
        <h2>Two letters, one shoreline.</h2>
        <p>We began with a sketch. The middle bar of the E doubled as the top of the R. That little shortcut gave us a question to work through. How much of the lagoon could we draw with just those two letters?</p>
      </section>
      <ol className="ebb-sketches" aria-label="Four studies of the monogram">
        {[
          ['A-Mark-Mangrove', 'The sketch', 'We kept the rounded corners and the open space between the two strokes.'],
          ['B-Mark-Mangrove', 'The current', 'We let the leg of the R run long, like the wake behind a canoe.'],
          ['C-Mark-Mangrove', 'The weave', 'Joining the strokes gave the R a firmer stem, but closed up the waterline.'],
          ['Emblem-Mangrove', 'The lagoon', 'We cut the stem at the waterline, curved the E into a ripple and set a low sun above it.'],
        ].map(([file, title, note], index) => (
          <li key={file}>
            <img src={'/brand/ebb/' + file + '.svg'} alt="" loading="lazy" />
            <h3><span>0{index + 1}</span> {title}</h3>
            <p>{note}</p>
          </li>
        ))}
      </ol>
      <div className="ebb-objects">
        <div><img src="/brand/ebb/Emblem-Mangrove.svg" alt="ER monogram with a ripple and a low sun" /></div>
        <div><img className="ebb-brass" src="/brand/ebb/key.webp" alt="A brass room key engraved with the monogram and 03" loading="lazy" /></div>
      </div>
      <section className="ebb-text">
        <h2>Checking in.</h2>
        <p>The smallest surface set the scale. On a brass key, the sun needs enough room to stay separate from the R. We carried that spacing across the gate, the welcome envelope and the bottles by the bath.</p>
      </section>
      <div className="ebb-pair">
        <img src="/brand/ebb/welcome.webp" width="1536" height="1024" alt="Welcome stationery in green and ivory on a teak table" loading="lazy" />
        <img src="/brand/ebb/applications.webp" width="1536" height="1024" alt="Bronze entry sign and the body wash and body milk bottles" loading="lazy" />
      </div>
      <section className="ebb-text">
        <h2>A length of adire.</h2>
        <p>On the dye bench, the cloth opens out into a field of small white lines. Follow the indigo through the house and it turns up twice more, folded across the bed and tucked beside a plate of akara.</p>
      </section>
      <div className="ebb-cloth">
        <img src="/brand/ebb/indigo.webp" alt="Dry patterned indigo cloth on the wooden dye bench" loading="lazy" />
        <img src="/brand/ebb/roomlight.webp" alt="An indigo runner at the foot of the bed" loading="lazy" />
        <img src="/brand/ebb/breakfast.webp" alt="A striped napkin beside akara, pap, pineapple and tea" loading="lazy" />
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
        <h2>By water.</h2>
        <p id="ebb-film-note">In our 21-second film, the monogram takes shape stroke by stroke. The sun becomes a glint on a brass key and we follow it through the house until the lamps come on.</p>
      </section>
      <div className="ebb-film">
        <img src="/brand/ebb/landing.webp" alt="A canoe tied to the landing" loading="lazy" />
        <video controls playsInline preload="none" poster="/brand/ebb/film.webp" aria-label="By water, a short film with instrumental music" aria-describedby="ebb-film-note" src="/brand/ebb/house.mp4" />
        <img src="/brand/ebb/passage.webp" alt="Light across a colonnade of arches" loading="lazy" />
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
