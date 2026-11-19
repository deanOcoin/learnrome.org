// the caveats stated once, properly, instead of hedging inside every event

import { Veil, SheetHeader } from './ui';

interface Props {
  onClose: () => void;
}

export default function AboutMap({ onClose }: Props) {
  return (
    <Veil onClose={onClose} label="How to read the globe">
      <div
        className="glass-strong plate-in scroll-slim my-0 h-full max-h-none w-full max-w-xl overflow-y-auto rounded-none p-5 sm:my-auto sm:h-auto sm:max-h-[88dvh] sm:rounded-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <SheetHeader
          eyebrow="How to read the globe"
          title="What this globe can and can't tell you"
          subtitle="A few honest words before you trust any map of the ancient world, this one included."
          onClose={onClose}
        />
        <div className="prose-body mt-5 space-y-3.5 text-[15px] leading-[1.6] text-ink">
          <p>
            <b>Ancient borders weren't lines.</b> A frontier was a zone: a river, a road, a string of forts, a
            fading gradient of tax collectors and garrisons that shaded off into peoples Rome influenced but never
            governed. Every polygon you see here is a simplification drawn to teach, not a survey.
          </p>
          <p>
            <b>The Roman world</b> is drawn as about seventy regions, roughly the size of provinces, and finer in Italy
            where the early Republic needs the detail. Each one gets a single status at every event, which is a
            judgment squeezed out of messy reality. "Client state" in particular covers everything from near-annexation
            to a king who took Roman money and did as he pleased.
          </p>
          <p>
            <b>Color means one thing.</b> Warm bronze is Rome, brighter where its hold was firmer. Cool colors are
            everyone else. Hatching marks Roman territory that had stopped obeying Rome, and dots mark conquests that
            historians know were about to be given back.
          </p>
          <p>
            <b>The rest of the world</b> is drawn more lightly: who held what, in broad strokes, from Han China to the
            kingdoms of the Nile. Where people lived as peoples rather than states, the edge is soft and dotted, because
            a hard line would claim more than anyone knows.
          </p>
          <p>
            <b>The veil.</b> Parts of the globe are dimmed. That's how much of the world the Mediterranean hadn't heard of
            yet, and it lifts as merchants, soldiers and travelers bring word home: India after Alexander, the silk
            people in the first century BCE, the coast of East Africa with the monsoon trade. You can switch it off in the
            menu.
          </p>
          <p className="text-ink-dim">
            Dates follow the usual chronology. Where tradition and evidence part company, the event text says so, and
            every event lists where its account comes from.
          </p>
        </div>

        <div className="rule-ticks mt-6" />
        <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-dim">
          <div className="text-[10px] uppercase tracking-[0.18em] text-ink-dim">The globe itself</div>
          <p>
            The surface is NASA's <span className="text-ink">Blue Marble Next Generation</span> imagery from July 2004,
            with relief and sea floor from NOAA's <span className="text-ink">ETOPO1</span>. Both are in the public domain.
            Reservoirs built behind modern dams have been painted out of the imagery, because the Romans never saw them:
            Lake Nasser, for one, would otherwise drown the old frontier at the First Cataract. Coastlines have moved too
            (Ephesus and Ostia were ports), and this globe doesn't try to show that.
          </p>
          <p>
            The stars are real ones, from the <span className="text-ink">Yale Bright Star Catalogue</span>, turned by the
            slow wobble of the Earth's axis to where they stood in the year on screen. In Caesar's day the pole star
            wasn't Polaris.
          </p>
          <p>
            Coastlines, lakes and rivers come from <span className="text-ink">Natural Earth</span>, also public domain.
            The territorial readings are the app's own. The type is <span className="text-ink">Fraunces</span>,{' '}
            <span className="text-ink">Literata</span> and <span className="text-ink">Inter</span>, under the SIL Open
            Font License. Every credit and licence the site owes is in its{' '}
            <a
              href="/licenses/NOTICE.txt"
              target="_blank"
              rel="noopener"
              className="text-ink underline decoration-line-bright underline-offset-2 transition-colors hover:text-accent hover:decoration-accent"
            >
              notices
            </a>
            .
          </p>
        </div>
      </div>
    </Veil>
  );
}
