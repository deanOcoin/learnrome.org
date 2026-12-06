// the stage: what the story player imports, lazily (it carries three.js; never from first paint)
export { Stage, type RenderOpts, type StageOpts, type StageStats } from './Stage';
export { fxDef, registerFx, registeredFx, type FxCtx, type FxDef, type FxFrame, type FxInstance } from '../fx/registry';
