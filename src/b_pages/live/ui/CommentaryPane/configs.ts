import {
  ArrowLeftRight,
  CircleDot,
  Clock,
  Crosshair,
  Goal,
  MonitorPlay,
  RectangleVertical,
  type LucideIcon,
} from 'lucide-react';

import type { CommentaryKind, MatchSide } from '../../model';

interface CommentaryKindMeta {
  title: string;
  Icon: LucideIcon;
  iconClassName?: string;
}

const COMMENTARY_KIND_META: Record<CommentaryKind, CommentaryKindMeta> = {
  goal: { title: '골', Icon: Goal },
  penalty: { title: '페널티킥', Icon: CircleDot, iconClassName: 'text-united-red' },
  yellowCard: {
    title: '경고',
    Icon: RectangleVertical,
    iconClassName: 'fill-card-yellow text-card-yellow',
  },
  redCard: {
    title: '퇴장',
    Icon: RectangleVertical,
    iconClassName: 'fill-united-red text-united-red',
  },
  sub: { title: '교체', Icon: ArrowLeftRight, iconClassName: 'text-win' },
  chance: { title: '찬스', Icon: Crosshair },
  period: { title: '진행', Icon: Clock },
  var: { title: 'VAR', Icon: MonitorPlay },
};

const SIDE_BORDER_CLASS: Record<MatchSide, string> = {
  united: 'border-united-red',
  opponent: 'border-foreground',
};

const COMMENTARY_HEADING = '문자중계';
const COMMENTARY_FILTER_LABEL = '중계 필터';
const ALL_FILTER_LABEL = '전체';

export {
  COMMENTARY_KIND_META,
  SIDE_BORDER_CLASS,
  COMMENTARY_HEADING,
  COMMENTARY_FILTER_LABEL,
  ALL_FILTER_LABEL,
};
