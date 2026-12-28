/**
 * SSE 스트림 payload 픽스처 — 백엔드가 보내는 JSON 그대로의 모양이다(스키마 통과 후 형태).
 * 맨유(33)가 홈, 리버풀(40)이 원정이다.
 */

import type {
  LiveStreamEventsDTO,
  LiveStreamInfoDTO,
  LiveStreamLineupDTO,
  LiveStreamPlayerDTO,
  LiveStreamTeamLineupDTO,
} from '@entities/matches/model';

const MATCH_ID = 1557450;
const UNITED_ID = 33;
const OPPONENT_ID = 40;

const STREAM_INFO_FIXTURE: LiveStreamInfoDTO = {
  matchId: MATCH_ID,
  date: '2026-12-01T20:00:00',
  status: '2H',
  round: { name: 'Regular Season - 15', number: 15 },
  venue: { name: 'Old Trafford', city: 'Manchester' },
  homeTeam: { teamId: UNITED_ID, name: 'Manchester United', logo: null, winner: null },
  awayTeam: { teamId: OPPONENT_ID, name: 'Liverpool', logo: null, winner: null },
  score: { home: 1, away: 0 },
  elapsed: 67,
  extra: null,
};

const buildPlayer = (
  overrides: Partial<LiveStreamPlayerDTO> & Pick<LiveStreamPlayerDTO, 'playerId'>
): LiveStreamPlayerDTO => ({
  name: `Player ${overrides.playerId}`,
  number: overrides.playerId % 100,
  position: 'MF',
  grid: null,
  photo: null,
  goals: [],
  cards: [],
  substitutions: [],
  ...overrides,
});

const UNITED_LINEUP_DTO: LiveStreamTeamLineupDTO = {
  teamId: UNITED_ID,
  name: 'Manchester United',
  formation: '4-3-3',
  startPlayers: [
    buildPlayer({ playerId: 1, position: 'GK', grid: '1:1' }),
    buildPlayer({
      playerId: 2,
      grid: '2:1',
      goals: [{ elapsedMinute: 34, extraMinute: null, type: 'NORMAL' }],
      cards: [{ elapsedMinute: 20, extraMinute: null, type: 'YELLOW' }],
    }),
    buildPlayer({
      playerId: 3,
      grid: '2:2',
      goals: [{ elapsedMinute: 80, extraMinute: null, type: 'OWN_GOAL' }],
      substitutions: [
        {
          direction: 'OUT',
          elapsedMinute: 60,
          extraMinute: null,
          counterpartPlayerId: 11,
        },
      ],
    }),
  ],
  substitutes: [
    buildPlayer({
      playerId: 11,
      substitutions: [
        {
          direction: 'IN',
          elapsedMinute: 60,
          extraMinute: null,
          counterpartPlayerId: 3,
        },
      ],
    }),
    buildPlayer({ playerId: 12 }),
  ],
};

const OPPONENT_LINEUP_DTO: LiveStreamTeamLineupDTO = {
  teamId: OPPONENT_ID,
  name: 'Liverpool',
  formation: '4-4-2',
  startPlayers: [
    buildPlayer({ playerId: 201, position: 'GK', grid: '1:1' }),
    buildPlayer({
      playerId: 202,
      grid: '2:1',
      cards: [{ elapsedMinute: 70, extraMinute: null, type: 'SECOND_YELLOW' }],
    }),
  ],
  substitutes: [buildPlayer({ playerId: 211 })],
};

const STREAM_LINEUP_FIXTURE: LiveStreamLineupDTO = {
  matchId: MATCH_ID,
  lineupStatus: 'AVAILABLE',
  home: UNITED_LINEUP_DTO,
  away: OPPONENT_LINEUP_DTO,
};

const STREAM_EVENTS_FIXTURE: LiveStreamEventsDTO = {
  matchId: MATCH_ID,
  events: [
    {
      elapsedMinute: 34,
      extraMinute: null,
      teamId: UNITED_ID,
      teamName: 'Manchester United',
      playerId: 2,
      playerName: 'Matheus Cunha',
      assistPlayerId: 3,
      assistPlayerName: 'Bruno Fernandes',
      type: 'GOAL',
      detail: 'Normal Goal',
      comments: null,
    },
    {
      elapsedMinute: 45,
      extraMinute: 2,
      teamId: OPPONENT_ID,
      teamName: 'Liverpool',
      playerId: 202,
      playerName: 'Virgil van Dijk',
      assistPlayerId: null,
      assistPlayerName: null,
      type: 'CARD',
      detail: 'Yellow Card',
      comments: null,
    },
    {
      elapsedMinute: 60,
      extraMinute: null,
      teamId: UNITED_ID,
      teamName: 'Manchester United',
      playerId: 3,
      playerName: 'Casemiro',
      assistPlayerId: 11,
      assistPlayerName: 'Manuel Ugarte',
      type: 'SUBSTITUTION',
      detail: 'Substitution 1',
      comments: null,
    },
  ],
};

export {
  MATCH_ID,
  UNITED_ID,
  OPPONENT_ID,
  STREAM_INFO_FIXTURE,
  STREAM_EVENTS_FIXTURE,
  STREAM_LINEUP_FIXTURE,
  UNITED_LINEUP_DTO,
  OPPONENT_LINEUP_DTO,
  buildPlayer,
};
