import { MANCHESTER_UNITED_TEAM_ID } from '@entities/coach/configs';
import type {
  LiveStreamEventsDTO,
  LiveStreamInfoDTO,
  LiveStreamLineupDTO,
} from '@entities/matches/model';

import { toCommentaryEntries, type SideByTeamId } from './toCommentaryEntries';
import { toLiveStatusMeta } from './toLiveStatusMeta';
import { toMinuteLabel } from './toMinuteLabel';
import { EMPTY_TEAM_LINEUP, toTeamLineup } from './toTeamLineup';
import type { LiveMatch, LiveTeam, MatchSide } from './types';

const LINEUP_AVAILABLE = 'AVAILABLE';
const TEAM_CODE_LENGTH = 3;
const REGULAR_SEASON_ROUND = /^Regular Season - (\d+)$/;
const PREMIER_LEAGUE_LABEL = '프리미어리그';
const DATE_TIME_PATTERN = /^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

interface LiveStreamSnapshot {
  info: LiveStreamInfoDTO;
  events: LiveStreamEventsDTO | null;
  lineup: LiveStreamLineupDTO | null;
}

const toTeamCode = (teamName: string): string =>
  teamName.replace(/\s+/g, '').slice(0, TEAM_CODE_LENGTH).toUpperCase();

const toCompetitionLabel = (round: LiveStreamInfoDTO['round']): string => {
  const roundName = round?.name ?? '';
  const regularSeasonRound = REGULAR_SEASON_ROUND.exec(roundName);
  if (regularSeasonRound) {
    return `${PREMIER_LEAGUE_LABEL} · ${regularSeasonRound[1]}라운드`;
  }
  return roundName;
};

const toKickoffLabel = (date: string): string => {
  const matched = DATE_TIME_PATTERN.exec(date);
  if (!matched) return '';
  const [, month, day, hour, minute] = matched;
  return `${Number(month)}월 ${Number(day)}일 ${hour}:${minute}`;
};

const toClock = (info: LiveStreamInfoDTO): string => {
  if (info.elapsed === null || info.elapsed === undefined) {
    return toKickoffLabel(info.date);
  }
  return toMinuteLabel(info.elapsed, info.extra);
};

const toLiveTeam = (
  team: LiveStreamInfoDTO['homeTeam'],
  score: number | null | undefined
): LiveTeam => ({
  name: team.name,
  code: toTeamCode(team.name),
  score: score ?? 0,
  isUnited: team.teamId === MANCHESTER_UNITED_TEAM_ID,
});

const toSideByTeamId = (info: LiveStreamInfoDTO): SideByTeamId => {
  const homeIsUnited = info.homeTeam.teamId === MANCHESTER_UNITED_TEAM_ID;
  const homeSide: MatchSide = homeIsUnited ? 'united' : 'opponent';
  const awaySide: MatchSide = homeIsUnited ? 'opponent' : 'united';
  return { [info.homeTeam.teamId]: homeSide, [info.awayTeam.teamId]: awaySide };
};

const toLiveMatch = ({ info, events, lineup }: LiveStreamSnapshot): LiveMatch => {
  const { status, period } = toLiveStatusMeta(info.status);
  const sideByTeamId = toSideByTeamId(info);
  const home = toLiveTeam(info.homeTeam, info.score?.home);
  const away = toLiveTeam(info.awayTeam, info.score?.away);
  const homeSide = sideByTeamId[info.homeTeam.teamId];
  const awaySide = sideByTeamId[info.awayTeam.teamId];

  const hasLineups =
    lineup?.lineupStatus === LINEUP_AVAILABLE && !!lineup.home && !!lineup.away;

  return {
    status,
    competition: toCompetitionLabel(info.round),
    venue: info.venue?.name ?? '',
    period,
    clock: toClock(info),
    home,
    away,
    hasLineups,
    lineups: {
      [homeSide]: lineup?.home ? toTeamLineup(lineup.home) : EMPTY_TEAM_LINEUP,
      [awaySide]: lineup?.away ? toTeamLineup(lineup.away) : EMPTY_TEAM_LINEUP,
    } as LiveMatch['lineups'],
    commentary: toCommentaryEntries(events?.events ?? [], sideByTeamId),
  };
};

export { toLiveMatch, type LiveStreamSnapshot };
