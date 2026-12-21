import { cn } from '@shared/utils';

import {
  selectHighlightState,
  toPitchPositions,
  type PitchPlacement,
  type PitchTeam,
} from '../../model';
import { PitchLines } from './PitchLines';
import { PlayerToken } from './PlayerToken';

const PITCH_LABEL = '라인업';
const EMPTY_HIGHLIGHT_IDS: readonly number[] = [];

// Tailwind는 완성된 클래스 문자열만 생성하므로 조립하지 않고 통째로 쓴다.
const PITCH_SURFACE_CLASS =
  'bg-[repeating-linear-gradient(var(--stripe-angle),var(--pitch)_0_6.25%,var(--pitch-stripe)_6.25%_12.5%)] [--stripe-angle:0deg] md:[--stripe-angle:90deg]';

const LABEL_PLACEMENT_CLASS: Record<PitchPlacement, string> = {
  left: 'top-2.5 left-3.5',
  right: 'right-3.5 bottom-2.5 md:top-2.5 md:bottom-auto',
};

interface TeamLayerProps {
  teamEntry: PitchTeam;
  placement: PitchPlacement;
  highlightedPlayerIds: readonly number[];
  visiblePlayerIds: readonly number[];
}

function TeamLayer({
  teamEntry,
  placement,
  highlightedPlayerIds,
  visiblePlayerIds,
}: TeamLayerProps) {
  const { side, team, lineup } = teamEntry;
  const positions = new Map(
    toPitchPositions(lineup.onPitch, placement).map((position) => [
      position.id,
      position,
    ])
  );

  return (
    <>
      <p
        className={cn(
          'absolute z-10 text-xs font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.75)]',
          LABEL_PLACEMENT_CLASS[placement]
        )}
      >
        {team.name} {lineup.formation}
      </p>
      <ul
        aria-label={`${team.name} 선발 ${lineup.formation}`}
        className="absolute inset-0"
      >
        {lineup.onPitch.map((player) => {
          const position = positions.get(player.id);
          if (!position) return null;

          return (
            <PlayerToken
              key={player.id}
              player={player}
              position={position}
              side={side}
              highlight={selectHighlightState({
                playerId: player.id,
                highlightedPlayerIds,
                visiblePlayerIds,
              })}
            />
          );
        })}
      </ul>
    </>
  );
}

interface PitchBoardProps {
  left: PitchTeam;
  right: PitchTeam;
  highlightedPlayerIds?: readonly number[];
}

function PitchBoard({
  left,
  right,
  highlightedPlayerIds = EMPTY_HIGHLIGHT_IDS,
}: PitchBoardProps) {
  const visiblePlayerIds = [...left.lineup.onPitch, ...right.lineup.onPitch].map(
    (player) => player.id
  );

  return (
    <section
      aria-label={PITCH_LABEL}
      className={cn(
        'relative aspect-[68/112] overflow-hidden rounded-[10px] border border-pitch-border md:aspect-[2/1]',
        PITCH_SURFACE_CLASS
      )}
    >
      <PitchLines />
      <TeamLayer
        teamEntry={left}
        placement="left"
        highlightedPlayerIds={highlightedPlayerIds}
        visiblePlayerIds={visiblePlayerIds}
      />
      <TeamLayer
        teamEntry={right}
        placement="right"
        highlightedPlayerIds={highlightedPlayerIds}
        visiblePlayerIds={visiblePlayerIds}
      />
    </section>
  );
}

export { PitchBoard, type PitchBoardProps };
