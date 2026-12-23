// the caveats stated once, properly, instead of hedging inside every event. and, at the foot,
// what this browser keeps of the reading, with the way to forget it

import { useState } from 'react';
import { useExit } from '../lib/useExit';
import { forgetReading } from '../lib/readLog';
import { dropLegacyKeys } from '../lib/legacyKeys';
import { replayOpening } from '../lib/useAppState';
import { globeAvailable } from '../lib/places';
import { motionOK } from '../lib/motion';
import { ALL_REGION_IDS } from '../types';
import { Veil, SheetHeader } from './ui';

interface Props {
  onClose: () => void;
}

export default function AboutMap({ onClose }: Props) {
  const exit = useExit(onClose);
  const [forgotten, setForgotten] = useState(false);
  const forget = () => {
    if (forgotten) return;
    forgetReading();
    dropLegacyKeys();
    setForgotten(true);
  };
  return (
    <Veil exit={exit} label="How to read the globe">
      <div
        className="dlg-sheet glass-strong plate-in max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dlg-head">
          <SheetHeader
            title="How to read the globe"
            subtitle="What this globe can tell you about the ancient world, and what no map of it can."
            subtitleClassName="short-480:hidden"
            onClose={exit.close}
          />
        </div>
        <div className="dlg-body scroll-slim pt-5">
          <div className="dlg-prose prose-body space-y-3.5 text-[15px] leading-[1.6] text-ink">
            <p>
              <b>Ancient borders weren’t lines.</b> A frontier was a zone: a river, a road, a string of forts, a
              fading gradient of tax collectors and garrisons that shaded off into peoples Rome influenced but never
              governed. Every border you see here is a simplification drawn to teach, not a survey. One that kept to a
              river or a mountain crest is drawn along it; anywhere else its turns are only there so it doesn’t look
              measured.
            </p>
            <p>
              <b>The Roman world</b> is drawn as {ALL_REGION_IDS.length} regions, roughly the size of provinces, and finer in
              Italy where the early Republic needs the detail. Each one gets a single status at every event, which is a
              judgment squeezed out of messy reality. “Client state” in particular covers everything from near-annexation
              to a king who took Roman money and did as he pleased.
            </p>
            <p>
              <b>Color means one thing.</b> Gold is Rome, brighter where its hold was firmer. Every other color is someone
              else. Hatching marks Roman territory that had stopped obeying Rome, and dots mark conquests that historians
              know were about to be given back.
            </p>
            <p>
              <b>The rest of the world</b> is drawn more lightly: who held what, in broad strokes, from Han China to the
              kingdoms of the Nile. Where people lived as peoples rather than states, the edge is soft and dotted, because
              a hard line would claim more than anyone knows.
            </p>
            <p>
              <b>The veil.</b> Parts of the globe are dimmed. That’s how much of the world the Mediterranean hadn’t heard of
              yet, and it lifts as merchants, soldiers and travelers bring word home: India after Alexander, the coast of
              East Africa with the monsoon trade, the land of silk around 100 CE. You can switch it off in the menu.
            </p>
            <p>
              <b>Roads, walls and routes.</b> A road appears in the year it was laid, where anyone recorded one. Its line
              joins the towns it passed through, so it shows the course and may sit a little off the paving itself. A
              frontier wall is drawn as a row of stones. A trade route was never a single track, so its line is broken,
              the corridor that caravans and ships kept to. Rivers, seas and mountains carry the names the Romans knew
              them by, where they knew them at all. Press any of them to see what it was. A city that wears a small arch
              lists what stood in it, and a press on it again goes through them.
            </p>
            <p className="text-ink-dim">
              Dates follow the usual chronology. Where tradition and evidence part company, the event text says so, and
              every event lists where its account comes from.
            </p>
          </div>

          <div className="rule-ticks mt-6" />
          <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-dim">
            {/* held to the 15px line the 10px label had */}
            <div className="eyebrow leading-[15px]">The globe itself</div>
            <p>
              The surface is NASA’s <span className="text-ink">Blue Marble Next Generation</span> imagery from July 2004,
              with relief and sea floor from NOAA’s <span className="text-ink">ETOPO</span> surveys. Both are in the public domain.
              Most large reservoirs behind modern dams have been painted out of the imagery, because the Romans never saw them:
              Lake Nasser, for one, would otherwise drown the old frontier at the First Cataract. Coastlines have moved too
              (Ephesus and Ostia were ports), and this globe doesn’t try to show that.
            </p>
            <p>
              The stars are real ones, from the <span className="text-ink">Yale Bright Star Catalogue</span>, turned by the
              slow wobble of the Earth’s axis to where they stood in the year on screen. In Caesar’s day the pole star
              wasn’t Polaris.
            </p>
            <p>
              Coastlines, lakes and rivers come from <span className="text-ink">Natural Earth</span>, also public domain.
              The territorial readings are the app’s own. The type is <span className="text-ink">Inter</span>, with{' '}
              <span className="text-ink">Fraunces</span> and <span className="text-ink">Literata</span> in the rulers’
              stories, all under the SIL Open Font License. Every credit and license the site owes is in its{' '}
              <a
                href="/licenses/NOTICE.txt"
                target="_blank"
                rel="noopener"
                className="text-ink underline decoration-line-bright underline-offset-2 transition-colors hover:decoration-ink"
              >
                notices
              </a>
              .
            </p>
          </div>

          <div className="rule-ticks mt-6" />
          <div className="mt-3 text-[12px] leading-relaxed text-ink-dim">
            <div className="eyebrow leading-[15px]">What this browser remembers</div>
            <p className="mt-2">
              The events you’ve read, the ones you opened lately and how far you got on each path and in each ruler’s story
              are kept here, in this browser, and nowhere else. Nothing is sent anywhere.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {/* not disabled once done: a disabled button drops focus to the page, out of the sheet.
                  both labels share one cell, so saying 'Done' doesn't shrink the button under the
                  pointer or move the line beside it; the hidden one is out of its name too. done, it
                  drops the shared hover and press, which would invite a click that does nothing */}
              <button
                type="button"
                onClick={forget}
                aria-disabled={forgotten || undefined}
                className={`dlg-btn tap grid justify-items-center rounded-full px-3 py-1.5 text-[12.5px] ${forgotten ? 'cursor-default' : ''}`}
              >
                <span className={`col-start-1 row-start-1 ${forgotten ? 'invisible' : ''}`}>Forget what I’ve read</span>
                <span className={`col-start-1 row-start-1 ${forgotten ? '' : 'invisible'}`}>Done</span>
              </button>
              <span className="text-[12px] text-ink-dim">Clears the read marks, recent events, paths and stories</span>
            </div>
            <span role="status" className="sr-only">
              {forgotten ? 'Done. The read marks, the recent events and how far you got on each path and in each story are cleared.' : ''}
            </span>
            {/* only where it would play: it needs the globe, and motion that is welcome */}
            {globeAvailable() && motionOK() && (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <button type="button" onClick={replayOpening} className="dlg-btn tap rounded-full px-3 py-1.5 text-[12.5px]">
                  Watch the opening again
                </button>
                <span className="text-[12px] text-ink-dim">Twenty-five seconds, from the first huts to Trajan. Your place is kept.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Veil>
  );
}
