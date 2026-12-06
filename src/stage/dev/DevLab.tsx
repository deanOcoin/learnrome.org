import { lazy, Suspense } from 'react';

// the stories' workbenches, reached with ?dev=kit, ?dev=stage or ?dev=style in the dev server
// only. App imports this file under import.meta.env.DEV, so no public build carries any of it
const KitGallery = lazy(() => import('./KitGallery'));
const StageLab = lazy(() => import('./StageLab'));
const StyleLab = lazy(() => import('./StyleLab'));

export default function DevLab({ which }: { which: string }) {
  return (
    <Suspense fallback={null}>
      {which === 'kit' ? <KitGallery /> : which === 'style' ? <StyleLab /> : <StageLab />}
    </Suspense>
  );
}
