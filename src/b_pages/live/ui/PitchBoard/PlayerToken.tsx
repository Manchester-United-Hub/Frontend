import type { CSSProperties } from 'react';

import { cn } from '@shared/utils';

import type {
  HighlightState,
  LineupPlayer,
  MatchSide,
  PitchPosition,
} from '../../model';
import { PlayerMarks } from './PlayerMarks';

const GOALKEEPER_POSITION = 'GK';
const FULL_PERCENT = 100;

const NUMBER_COLOR_CLASS: Record<MatchSide, string> = {
  united: 'bg-united-red text-white',
  opponent: 'bg-foreground text-background',
};

interface PlayerTokenProps {
  player: LineupPlayer;
  position: PitchPosition;
  side: MatchSide;
  highlight: HighlightState;
}

/**
 * 가로 피치는 x/y, 모바일 세로 피치는 90° 돌린 mx/my를 쓴다.
 * 왼쪽 팀이 위에서 아래로 공격하도록 left = 100 − y, top = x다.
 */
const toPositionStyle = ({ x, y }: PitchPosition) =>
  ({
    '--x': `${x}%`,
    '--y': `${y}%`,
    '--mx': `${FULL_PERCENT - y}%`,
    '--my': `${x}%`,
  }) as CSSProperties;

function PlayerToken({ player, position, side, highlight }: PlayerTokenProps) {
  const isGoalkeeper = player.position === GOALKEEPER_POSITION;

  return (
    <li
      style={toPositionStyle(position)}
      className={cn(
        'absolute top-(--my) left-(--mx) z-0 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-[3px] md:top-(--y) md:left-(--x)',
        'motion-safe:transition-[left,top,opacity] motion-safe:duration-[450ms]',
        highlight === 'dimmed' && 'opacity-40',
        highlight === 'focused' && 'z-10'
      )}
    >
      <span
        className={cn(
          'relative grid h-8 w-8 place-items-center rounded-full border-2 border-white/85 text-[13px] font-extrabold shadow-[0_2px_6px_rgba(0,0,0,0.35)] motion-safe:transition-transform',
          isGoalkeeper
            ? 'bg-pitch-gk text-foreground'
            : NUMBER_COLOR_CLASS[side],
          highlight === 'focused' && 'scale-125 ring-4 ring-white/45'
        )}
      >
        {player.number}
        <PlayerMarks marks={player.marks} />
      </span>
      <span className="text-center text-[11px] leading-[1.15] font-semibold break-keep text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.75)]">
        {player.name}
      </span>
    </li>
  );
}

export { PlayerToken, type PlayerTokenProps };
