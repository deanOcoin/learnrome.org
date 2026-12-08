import { lazy, Suspense } from 'react';

// the stories' workbenches, reached with ?dev=kit, ?dev=stage, ?dev=style, ?dev=rulers or
// ?dev=player in the dev server
// only. App imports this file under import.meta.env.DEV, so no public build carries any of it
// a story's own drawings come with that story (src/stage/kit), and these three show every drawing
// or play any story from its own glob: so the whole kit is fetched before one of them opens. the
// sheet and the player (SheetLab) load a story as the app does, drawings and all
const withAllArts = <T,>(load: () => Promise<T>) => () =>
  Promise.all([load(), import('../kit').then((kit) => kit.loadAllArts())]).then(([m]) => m);
const KitGallery = lazy(withAllArts(() => import('./KitGallery')));
const StageLab = lazy(withAllArts(() => import('./StageLab')));
const StyleLab = lazy(withAllArts(() => import('./StyleLab')));
const SheetLab = lazy(() => import('./SheetLab'));

export default function DevLab({ which }: { which: string }) {
  return (
    <Suspense fallback={null}>
      {which === 'kit' ? (
        <KitGallery />
      ) : which === 'style' ? (
        <StyleLab />
      ) : which === 'rulers' || which === 'player' ? (
        <SheetLab which={which} />
      ) : (
        <StageLab />
      )}
    </Suspense>
  );
}
