import { cn } from '@shared/utils';

import type { CommentaryEntry, MatchSide } from '../../model';
import { COMMENTARY_KIND_META, SIDE_BORDER_CLASS } from './configs';

interface CommentaryItemProps {
  entry: CommentaryEntry;
  side: MatchSide;
  isSelected: boolean;
  onSelect: (entryId: string) => void;
}

function CommentaryItem({
  entry,
  side,
  isSelected,
  onSelect,
}: CommentaryItemProps) {
  const { title, Icon, iconClassName } = COMMENTARY_KIND_META[entry.kind];

  const handleClick = () => onSelect(entry.id);

  return (
    <li className="border-t border-border first:border-t-0">
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={handleClick}
        className={cn(
          'grid w-full grid-cols-[3rem_1fr] items-start gap-x-3 gap-y-0.5 border-l-4 px-3.5 py-2.5 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset md:grid-cols-[3.25rem_6rem_1fr]',
          SIDE_BORDER_CLASS[side],
          isSelected && 'bg-card-yellow/25 hover:bg-card-yellow/25'
        )}
      >
        <span className="row-span-2 font-bold tabular-nums md:row-span-1">
          {entry.minute}
        </span>
        <span className="col-start-2 inline-flex items-center gap-1.5 font-semibold">
          <Icon className={cn('h-3.5 w-3.5', iconClassName)} />
          {title}
        </span>
        <span
          className={cn(
            'col-start-2 md:col-start-3 md:row-start-1',
            entry.kind === 'goal' && 'font-bold'
          )}
        >
          {entry.text}
        </span>
      </button>
    </li>
  );
}

export { CommentaryItem, type CommentaryItemProps };
