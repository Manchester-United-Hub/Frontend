import type { LiveStreamEventDTO } from '@entities/matches/model';

import { toMinuteLabel } from './toMinuteLabel';
import type { CommentaryEntry, CommentaryKind, MatchSide } from './types';

type SideByTeamId = Record<number, MatchSide>;

const EVENT_TYPE = {
  goal: 'GOAL',
  card: 'CARD',
  substitution: 'SUBSTITUTION',
  var: 'VAR',
} as const;

const OWN_GOAL_DETAIL = 'own goal';
const PENALTY_DETAIL = 'penalty';
const MISSED_DETAIL = 'missed';
const YELLOW_CARD_DETAIL = 'yellow card';
const UNKNOWN_PLAYER_NAME = '선수 미상';
const MINUTE_ORDER_WEIGHT = 1000;

const includesDetail = (event: LiveStreamEventDTO, keyword: string) =>
  (event.detail ?? '').toLowerCase().includes(keyword);

const toGoalKind = (event: LiveStreamEventDTO): CommentaryKind =>
  includesDetail(event, PENALTY_DETAIL) ? 'penalty' : 'goal';

const toCardKind = (event: LiveStreamEventDTO): CommentaryKind =>
  event.detail?.toLowerCase() === YELLOW_CARD_DETAIL
    ? 'yellowCard'
    : 'redCard';

const toKind = (event: LiveStreamEventDTO): CommentaryKind | null => {
  switch (event.type) {
    case EVENT_TYPE.goal:
      return toGoalKind(event);
    case EVENT_TYPE.card:
      return toCardKind(event);
    case EVENT_TYPE.substitution:
      return 'sub';
    case EVENT_TYPE.var:
      return 'var';
    default:
      return null;
  }
};

const toGoalText = (event: LiveStreamEventDTO, player: string): string => {
  if (includesDetail(event, OWN_GOAL_DETAIL)) return `자책골 — ${player}`;
  if (includesDetail(event, MISSED_DETAIL)) return `페널티킥 실축 — ${player}`;
  return event.assistPlayerName
    ? `${player} (도움 ${event.assistPlayerName})`
    : player;
};

const toBaseText = (
  event: LiveStreamEventDTO,
  kind: CommentaryKind
): string => {
  const player = event.playerName ?? UNKNOWN_PLAYER_NAME;
  switch (kind) {
    case 'goal':
    case 'penalty':
      return toGoalText(event, player);
    case 'yellowCard':
      return `${player} 경고`;
    case 'redCard':
      return `${player} 퇴장`;
    case 'sub':
      return `${player} 아웃, ${event.assistPlayerName ?? UNKNOWN_PLAYER_NAME} 투입`;
    default:
      return [event.detail, event.playerName].filter(Boolean).join(' — ');
  }
};

const toText = (event: LiveStreamEventDTO, kind: CommentaryKind): string => {
  const base = toBaseText(event, kind);
  return event.comments ? `${base} · ${event.comments}` : base;
};

const toPlayerIds = (event: LiveStreamEventDTO): number[] =>
  [event.playerId, event.assistPlayerId].filter(
    (playerId): playerId is number => typeof playerId === 'number'
  );

const toOrder = (event: LiveStreamEventDTO): number =>
  event.elapsedMinute * MINUTE_ORDER_WEIGHT + (event.extraMinute ?? 0);

const toCommentaryEntries = (
  events: LiveStreamEventDTO[],
  sideByTeamId: SideByTeamId
): CommentaryEntry[] => {
  const occurrences = new Map<string, number>();

  const chronological = events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => toOrder(a.event) - toOrder(b.event) || a.index - b.index)
    .flatMap(({ event }): CommentaryEntry[] => {
      const kind = toKind(event);
      if (!kind) return [];

      const baseKey = [
        event.elapsedMinute,
        event.extraMinute ?? 0,
        event.type,
        event.playerId ?? 0,
      ].join('-');
      const occurrence = occurrences.get(baseKey) ?? 0;
      occurrences.set(baseKey, occurrence + 1);

      return [
        {
          id: `${baseKey}-${occurrence}`,
          minute: toMinuteLabel(event.elapsedMinute, event.extraMinute),
          side: event.teamId ? (sideByTeamId[event.teamId] ?? 'neutral') : 'neutral',
          kind,
          text: toText(event, kind),
          playerIds: toPlayerIds(event),
        },
      ];
    });

  return chronological.reverse();
};

export { toCommentaryEntries, type SideByTeamId };
