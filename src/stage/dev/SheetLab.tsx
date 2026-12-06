import { lazy, Suspense, useState } from 'react';

// the rulers sheet (?dev=rulers&r=<id>) and the story player (?dev=player&story=<id>) on their own,
// outside the app, so each can be built and seen before the shell wires them in. dev only
const RulersSheet = lazy(() => import('../../rulers/view/RulersSheet'));
const StoryPlayer = lazy(() => import('../../rulers/player/StoryPlayer'));

export default function SheetLab({ which }: { which: 'rulers' | 'player' }) {
  const q = new URLSearchParams(window.location.search);
  const [ruler, setRuler] = useState<string | null>(q.get('r'));
  const [story, setStory] = useState<string | null>(which === 'player' ? (q.get('story') ?? 'caesar') : null);
  const [said, setSaid] = useState('');
  const say = (s: string) => setSaid(s);
  return (
    <div className="h-dvh bg-space text-ink">
      <p className="fixed bottom-2 left-2 z-[100] text-[11px] text-ink-dim" data-lab-said>
        {said}
      </p>
      <Suspense fallback={null}>
        {which === 'rulers' && (
          <RulersSheet
            ruler={ruler}
            onRuler={(id) => setRuler(id)}
            onPlay={(id, chain) => {
              say(`play ${id}${chain ? ' (chain)' : ''}`);
              setStory(id);
            }}
            onOpenEvent={(e) => say(`open event ${e}`)}
            onClose={() => say('close')}
          />
        )}
        {story && (
          <StoryPlayer
            id={story}
            chain={q.get('chain') === '1'}
            globe={() => null}
            onNext={(id) => setStory(id)}
            onOpenRuler={(id) => {
              say(`open ruler ${id}`);
              setStory(null);
              setRuler(id);
            }}
            onOpenEvent={(e) => say(`open event ${e}`)}
            onClose={() => {
              say('close the story');
              setStory(null);
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
