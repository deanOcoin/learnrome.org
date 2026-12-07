// the story's clock, pure: time to scene, caption, chapter and value. no three.js
export { CAPTION_MAX, checkStory, YEAR_MAX, YEAR_MIN, type CheckOpts } from './check';
export { clamp01, DEFAULT_EASE, ease, EASE_NAMES, EASES, smoothstep } from './ease';
export {
  CAPTION_FADE,
  captionsAt,
  chapterAt,
  layoutStory,
  sceneAt,
  stillAt,
  stillTime,
  TRANSITION_SECONDS,
  type CaptionAt,
  type ChapterSpan,
  type Layout,
  type LayoutOpts,
  type SceneAt,
  type SceneSpan,
} from './layout';
export { heldFloor, holdsSomething } from './held';
export { fbm1, hash1, hash2, hashString, noise1, rng } from './noise';
export {
  cameraAt,
  DEFAULT_FOV,
  evalTrack,
  holdString,
  isKeyed,
  keysOf,
  lerpCamera,
  lerpNumber,
  lerpVec2,
  lerpVec3,
  numberAt,
  stringAt,
  stringsOf,
  vec2At,
  vec3At,
  type Lerp,
} from './tracks';
