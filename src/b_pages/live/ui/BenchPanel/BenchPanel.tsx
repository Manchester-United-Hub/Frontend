import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { ArrowDown, ArrowUp, ChevronDown } from 'lucide-react';

import { cn } from '@shared/utils';

import {
  selectBenchPlayers,
  selectHighlightState,
  type HighlightState,
  type LineupPlayer,
  type MatchSide,
  type PitchTeam,
} from '../../model';

const EMPTY_HIGHLIGHT_IDS: readonly number[] = [];

const NUMBER_BORDER_CLASS: Record<MatchSide, string> = {
  united: 'border-united-red',
  opponent: 'border-foreground',
};

interface SubstitutionTagProps {
  player: LineupPlayer;
}

function SubstitutionTag({ player }: SubstitutionTagProps) {
  const subOut = player.marks.find((mark) => mark.type === 'subOut');
  const subIn = player.marks.find((mark) => mark.type === 'subIn');

  if (subOut) {
    return (
      <span className="inline-flex items-center font-semibold text-united-red-ink">
        <ArrowDown className="h-3 w-3" />
        <span aria-hidden="true">{subOut.minute}</span>
        <span className="sr-only">교체 아웃 {subOut.minute}</span>
      </span>
    );
  }
  if (subIn) {
    return (
      <span className="inline-flex items-center font-semibold text-win">
        <ArrowUp className="h-3 w-3" />
        <span aria-hidden="true">{subIn.minute}</span>
        <span className="sr-only">교체 투입 {subIn.minute}</span>
      </span>
    );
  }
  return null;
}

interface BenchChipProps {
  player: LineupPlayer;
  side: MatchSide;
  highlight: HighlightState;
}

function BenchChip({ player, side, highlight }: BenchChipProps) {
  return (
    <li
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-muted py-0.5 pr-2.5 pl-0.5 text-xs font-medium motion-safe:transition-opacity',
        highlight === 'dimmed' && 'opacity-45',
        highlight === 'focused' && 'bg-card-yellow/30 ring-2 ring-card-yellow'
      )}
    >
      <span
        className={cn(
          'grid h-[22px] w-[22px] place-items-center rounded-full border-2 bg-background text-[11px] font-bold',
          NUMBER_BORDER_CLASS[side]
        )}
      >
        {player.number}
      </span>
      {player.name}
      <SubstitutionTag player={player} />
    </li>
  );
}

type BenchAlign = 'start' | 'end';

interface BenchPanelProps {
  teamEntry: PitchTeam;
  align: BenchAlign;
  highlightedPlayerIds?: readonly number[];
}

function BenchPanel({
  teamEntry,
  align,
  highlightedPlayerIds = EMPTY_HIGHLIGHT_IDS,
}: BenchPanelProps) {
  const { side, team, lineup } = teamEntry;
  const players = selectBenchPlayers(lineup);
  const visiblePlayerIds = players.map((player) => player.id);
  const isEnd = align === 'end';

  return (
    <Disclosure
      as="section"
      aria-label={`${team.name} 후보`}
      className="rounded-[10px] border border-border bg-card p-3"
    >
      <h2 className={cn('text-[13px] font-bold', isEnd && 'text-right')}>
        <DisclosureButton
          className={cn(
            'group flex w-full items-center justify-between gap-2 text-left max-md:cursor-pointer md:pointer-events-none md:justify-start',
            isEnd && 'md:justify-end'
          )}
        >
          {team.name} 후보
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 motion-safe:transition-transform group-data-open:rotate-180 md:hidden"
          />
        </DisclosureButton>
      </h2>
      <DisclosurePanel
        static
        as="ul"
        className={cn(
          'mt-2 flex flex-wrap gap-1.5 max-md:not-data-open:hidden',
          isEnd && 'justify-end'
        )}
      >
        {players.map((player) => (
          <BenchChip
            key={player.id}
            player={player}
            side={side}
            highlight={selectHighlightState({
              playerId: player.id,
              highlightedPlayerIds,
              visiblePlayerIds,
            })}
          />
        ))}
      </DisclosurePanel>
    </Disclosure>
  );
}

export { BenchPanel, type BenchPanelProps, type BenchAlign };
