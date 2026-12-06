// the rulers sheet: the sheet builder replaces this placeholder (props fixed in WAVE2.md)
export interface RulersSheetProps {
  ruler: string | null;
  onRuler(id: string | null): void;
  onPlay(id: string, chain?: boolean): void;
  onOpenEvent(eventId: string): void;
  onClose(): void;
}

export default function RulersSheet(_: RulersSheetProps) {
  return null;
}
