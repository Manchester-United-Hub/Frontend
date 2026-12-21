import type { CommentaryEntry } from '../../model';

interface PeriodNoteProps {
  entry: CommentaryEntry;
}

function PeriodNote({ entry }: PeriodNoteProps) {
  return (
    <li className="flex gap-3 border-t border-border bg-muted px-4 py-2 text-[13px] text-muted-foreground first:border-t-0">
      <span className="w-12 flex-none font-bold tabular-nums">
        {entry.minute}
      </span>
      <span>{entry.text}</span>
    </li>
  );
}

export { PeriodNote, type PeriodNoteProps };
