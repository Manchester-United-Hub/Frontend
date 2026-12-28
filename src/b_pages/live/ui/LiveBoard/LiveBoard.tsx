'use client';

import { useState } from 'react';

import {
  selectCommentary,
  selectPitchTeams,
  toTimelinePercent,
  type CommentaryFilter,
  type LiveMatch,
} from '../../model';
import { BenchPanel } from '../BenchPanel';
import { CommentaryPane, FocusCaption, TimelineStrip } from '../CommentaryPane';
import { LineupNotice } from '../LineupNotice';
import { PitchBoard } from '../PitchBoard';

const EMPTY_PLAYER_IDS: readonly number[] = [];
const FINISHED_PERCENT = 100;

const toElapsedPercent = ({ status, clock }: Pick<LiveMatch, 'status' | 'clock'>) =>
  status === 'finished' ? FINISHED_PERCENT : toTimelinePercent(clock);

interface LiveBoardProps {
  match: LiveMatch;
}

function LiveBoard({ match }: LiveBoardProps) {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [filter, setFilter] = useState<CommentaryFilter>('all');

  const [leftTeam, rightTeam] = selectPitchTeams(match);
  const selectedEntry =
    match.commentary.find((entry) => entry.id === selectedEntryId) ?? null;
  const highlightedPlayerIds = selectedEntry?.playerIds ?? EMPTY_PLAYER_IDS;
  const visibleEntries = selectCommentary(match.commentary, filter);
  const elapsedPercent = toElapsedPercent(match);

  const handleSelectEntry = (entryId: string) =>
    setSelectedEntryId((current) => (current === entryId ? null : entryId));
  const handleClearSelection = () => setSelectedEntryId(null);

  return (
    <div className="mt-3 flex flex-col gap-2">
      {match.hasLineups ? (
        <>
          <PitchBoard
            left={leftTeam}
            right={rightTeam}
            highlightedPlayerIds={highlightedPlayerIds}
          />
          <div className="grid grid-cols-2 gap-2">
            <BenchPanel
              teamEntry={leftTeam}
              align="start"
              highlightedPlayerIds={highlightedPlayerIds}
            />
            <BenchPanel
              teamEntry={rightTeam}
              align="end"
              highlightedPlayerIds={highlightedPlayerIds}
            />
          </div>
        </>
      ) : (
        <LineupNotice />
      )}
      <FocusCaption entry={selectedEntry} onClear={handleClearSelection} />
      <TimelineStrip
        entries={visibleEntries}
        leftSide={leftTeam.side}
        rightSide={rightTeam.side}
        elapsedPercent={elapsedPercent}
        selectedEntryId={selectedEntryId}
        onSelect={handleSelectEntry}
      />
      <CommentaryPane
        entries={visibleEntries}
        leftTeam={leftTeam}
        rightTeam={rightTeam}
        filter={filter}
        selectedEntryId={selectedEntryId}
        onFilterChange={setFilter}
        onSelectEntry={handleSelectEntry}
      />
    </div>
  );
}

export { LiveBoard, type LiveBoardProps };
