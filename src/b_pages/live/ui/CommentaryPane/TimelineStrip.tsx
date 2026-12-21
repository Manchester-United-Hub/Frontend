import { cn } from '@shared/utils';

import {
  spreadTimelineMarkers,
  toTimelinePercent,
  type CommentaryEntry,
  type MatchSide,
} from '../../model';
import { TIMELINE_MIN_GAP_PERCENT } from '../../model/configs';
import { COMMENTARY_KIND_META, SIDE_BORDER_CLASS } from './configs';

const STRIP_LABEL = '시간대별 주요 장면';
const HALFTIME_PERCENT = 50;

type Lane = 'top' | 'bottom';

const LANE_POSITION_CLASS: Record<Lane, string> = {
  top: 'top-1',
  bottom: 'top-[46px]',
};

interface TimelineLaneProps {
  entries: CommentaryEntry[];
  side: MatchSide;
  lane: Lane;
  selectedEntryId: string | null;
  onSelect: (entryId: string) => void;
}

function TimelineLane({
  entries,
  side,
  lane,
  selectedEntryId,
  onSelect,
}: TimelineLaneProps) {
  const markers = spreadTimelineMarkers(
    entries.map((entry) => ({
      id: entry.id,
      percent: toTimelinePercent(entry.minute),
    })),
    TIMELINE_MIN_GAP_PERCENT
  );

  return (
    <>
      {markers.map((marker) => {
        const entry = entries.find((candidate) => candidate.id === marker.id);
        if (!entry) return null;

        const { title, Icon, iconClassName } = COMMENTARY_KIND_META[entry.kind];
        const handleClick = () => onSelect(entry.id);

        return (
          <button
            key={entry.id}
            type="button"
            aria-label={`${entry.minute} ${title}`}
            aria-pressed={entry.id === selectedEntryId}
            onClick={handleClick}
            style={{ left: `${marker.percent}%` }}
            className={cn(
              'absolute grid h-[26px] w-[26px] -translate-x-1/2 place-items-center rounded-full border-2 bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              LANE_POSITION_CLASS[lane],
              SIDE_BORDER_CLASS[side],
              entry.id === selectedEntryId && 'ring-[3px] ring-card-yellow'
            )}
          >
            <Icon className={cn('h-3.5 w-3.5', iconClassName)} />
          </button>
        );
      })}
    </>
  );
}

interface TimelineStripProps {
  entries: CommentaryEntry[];
  leftSide: MatchSide;
  rightSide: MatchSide;
  elapsedPercent: number;
  selectedEntryId: string | null;
  onSelect: (entryId: string) => void;
}

/** 위쪽 줄은 왼쪽 팀, 아래쪽 줄은 오른쪽 팀 장면이다. 좁은 화면에서는 목록과 겹쳐 쓸모가 적어 숨긴다. */
function TimelineStrip({
  entries,
  leftSide,
  rightSide,
  elapsedPercent,
  selectedEntryId,
  onSelect,
}: TimelineStripProps) {
  const scenes = entries.filter((entry) => entry.side !== 'neutral');

  return (
    <div
      role="group"
      aria-label={STRIP_LABEL}
      className="relative mx-2.5 my-1 hidden h-[78px] md:block"
    >
      <div className="absolute top-[38px] right-0 left-0 h-1 rounded-full bg-muted" />
      <div
        className="absolute top-[38px] left-0 h-1 rounded-full bg-muted-foreground"
        style={{ width: `${elapsedPercent}%` }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[30px] h-5 border-l-2 border-muted-foreground"
        style={{ left: `${HALFTIME_PERCENT}%` }}
      />
      <TimelineLane
        entries={scenes.filter((entry) => entry.side === leftSide)}
        side={leftSide}
        lane="top"
        selectedEntryId={selectedEntryId}
        onSelect={onSelect}
      />
      <TimelineLane
        entries={scenes.filter((entry) => entry.side === rightSide)}
        side={rightSide}
        lane="bottom"
        selectedEntryId={selectedEntryId}
        onSelect={onSelect}
      />
    </div>
  );
}

export { TimelineStrip, type TimelineStripProps };
