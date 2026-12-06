import { lazy, Suspense } from 'react';

// the stories' workbenches, reached with ?dev=kit, ?dev=stage, ?dev=style, ?dev=rulers or
// ?dev=player in the dev server
// only. App imports this file under import.meta.env.DEV, so no public build carries any of it
const KitGallery = lazy(() => import('./KitGallery'));
const StageLab = lazy(() => import('./StageLab'));
const StyleLab = lazy(() => import('./StyleLab'));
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
