import { ArrowUp, Goal } from 'lucide-react';

import { cn } from '@shared/utils';

import type { PlayerMark } from '../../model';

const MARK_CHIP_CLASS =
  'grid h-[15px] min-w-[15px] place-items-center rounded-full bg-background text-[9px] font-bold leading-none text-foreground shadow-sm';
const CARD_CHIP_CLASS = 'mt-px h-[13px] w-[9px] rounded-[2px] shadow-sm';
const MULTIPLE_GOALS = 2;

const toMinutes = (marks: PlayerMark[]) =>
  marks.map((mark) => mark.minute).join(', ');

interface PlayerMarksProps {
  marks: PlayerMark[];
}

function PlayerMarks({ marks }: PlayerMarksProps) {
  const goals = marks.filter((mark) => mark.type === 'goal');
  const yellowCards = marks.filter((mark) => mark.type === 'yellowCard');
  const redCards = marks.filter((mark) => mark.type === 'redCard');
  const subIns = marks.filter((mark) => mark.type === 'subIn');

  if (
    goals.length + yellowCards.length + redCards.length + subIns.length ===
    0
  ) {
    return null;
  }

  return (
    <span className="absolute -top-1.5 -right-2.5 flex gap-px">
      {goals.length > 0 ? (
        <span className={MARK_CHIP_CLASS}>
          <Goal className="h-2.5 w-2.5" />
          {goals.length >= MULTIPLE_GOALS ? (
            <span aria-hidden="true">{goals.length}</span>
          ) : null}
          <span className="sr-only">골 {toMinutes(goals)}</span>
        </span>
      ) : null}
      {yellowCards.length > 0 ? (
        <span className={cn(CARD_CHIP_CLASS, 'bg-card-yellow')}>
          <span className="sr-only">경고 {toMinutes(yellowCards)}</span>
        </span>
      ) : null}
      {redCards.length > 0 ? (
        <span className={cn(CARD_CHIP_CLASS, 'bg-united-red')}>
          <span className="sr-only">퇴장 {toMinutes(redCards)}</span>
        </span>
      ) : null}
      {subIns.length > 0 ? (
        <span className={MARK_CHIP_CLASS}>
          <ArrowUp className="h-2.5 w-2.5 text-win" strokeWidth={3} />
          <span className="sr-only">교체 투입 {toMinutes(subIns)}</span>
        </span>
      ) : null}
    </span>
  );
}

export { PlayerMarks, type PlayerMarksProps };
