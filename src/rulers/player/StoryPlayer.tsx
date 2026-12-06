import type { GlobeStoryPort } from '../../globe/storyTypes';

// the story player: the player builder replaces this placeholder (props fixed in WAVE2.md)
export interface StoryPlayerProps {
  id: string;
  chain: boolean;
  globe(): GlobeStoryPort | null;
  onNext(id: string): void;
  onOpenRuler(id: string): void;
  onOpenEvent(eventId: string): void;
  onClose(): void;
}

export default function StoryPlayer(_: StoryPlayerProps) {
  return null;
}
