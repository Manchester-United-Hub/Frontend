import { SegmentedControl } from '@shared/ui';

import type {
  CommentaryEntry,
  CommentaryFilter,
  PitchTeam,
} from '../../model';
import { CommentaryItem } from './CommentaryItem';
import {
  ALL_FILTER_LABEL,
  COMMENTARY_FILTER_LABEL,
  COMMENTARY_HEADING,
} from './configs';
import { PeriodNote } from './PeriodNote';

interface CommentaryPaneProps {
  entries: CommentaryEntry[];
  leftTeam: PitchTeam;
  rightTeam: PitchTeam;
  filter: CommentaryFilter;
  selectedEntryId: string | null;
  onFilterChange: (filter: CommentaryFilter) => void;
  onSelectEntry: (entryId: string) => void;
}

/** `entries`는 이미 필터가 적용된 목록이다. 필터 값은 컨트롤 표시에만 쓴다. */
function CommentaryPane({
  entries,
  leftTeam,
  rightTeam,
  filter,
  selectedEntryId,
  onFilterChange,
  onSelectEntry,
}: CommentaryPaneProps) {
  const filterOptions = [
    { value: 'all', label: ALL_FILTER_LABEL },
    { value: leftTeam.side, label: leftTeam.team.name },
    { value: rightTeam.side, label: rightTeam.team.name },
  ] as const;

  return (
    <section aria-label={COMMENTARY_HEADING}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-[-0.01em]">
          {COMMENTARY_HEADING}
        </h2>
        <SegmentedControl
          options={filterOptions}
          value={filter}
          onChange={onFilterChange}
          aria-label={COMMENTARY_FILTER_LABEL}
        />
      </div>
      <ol className="overflow-hidden rounded-[10px] border border-border bg-card">
        {entries.map((entry) =>
          entry.side === 'neutral' ? (
            <PeriodNote key={entry.id} entry={entry} />
          ) : (
            <CommentaryItem
              key={entry.id}
              entry={entry}
              side={entry.side}
              isSelected={entry.id === selectedEntryId}
              onSelect={onSelectEntry}
            />
          )
        )}
      </ol>
    </section>
  );
}

export { CommentaryPane, type CommentaryPaneProps };
