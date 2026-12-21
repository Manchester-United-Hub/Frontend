/**
 * 라이브 경기 픽스처 — 화면 타입(LiveMatch)을 손으로 쓴 값이다.
 * 목데이터(mockData.ts)와 분리해 목데이터 수정이 테스트 기대값을 바꾸지 않게 한다.
 */

import type {
  LineupPlayer,
  LiveMatch,
  PitchTeam,
  TeamLineup,
} from '@pages/live/model/types';

const BENCH_COUNT = 2;
const BENCH_ID_OFFSET = 20;

/**
 * 포메이션 문자열("4-3-3")로 선발 11명과 후보 2명을 만든다.
 * 선수 id는 firstId부터 이어지고, 등번호는 1부터다. 첫 줄(row 1)은 GK다.
 */
const buildLineupFixture = (
  formation: string,
  firstId: number
): TeamLineup => {
  const rowSizes = [1, ...formation.split('-').map(Number)];
  const grids = rowSizes.flatMap((size, rowIndex) =>
    Array.from({ length: size }, (_, colIndex) => ({
      rowIndex,
      grid: `${rowIndex + 1}:${colIndex + 1}`,
    }))
  );

  const onPitch = grids.map(
    ({ rowIndex, grid }, index): LineupPlayer => ({
      id: firstId + index,
      number: index + 1,
      name: `선수${firstId + index}`,
      nameEn: `Player ${firstId + index}`,
      position: rowIndex === 0 ? 'GK' : 'MF',
      grid,
      marks: [],
    })
  );
  const substitutes = Array.from(
    { length: BENCH_COUNT },
    (_, index): LineupPlayer => ({
      id: firstId + BENCH_ID_OFFSET + index,
      number: BENCH_ID_OFFSET + index,
      name: `후보${firstId + BENCH_ID_OFFSET + index}`,
      nameEn: `Substitute ${firstId + BENCH_ID_OFFSET + index}`,
      position: 'MF',
      grid: null,
      marks: [],
    })
  );

  return { formation, onPitch, starters: onPitch, substitutes };
};

const UNITED_FIRST_ID = 100;
const OPPONENT_FIRST_ID = 200;

const UNITED_LINEUP_FIXTURE = buildLineupFixture('4-3-3', UNITED_FIRST_ID);
const OPPONENT_LINEUP_FIXTURE = buildLineupFixture('4-4-2', OPPONENT_FIRST_ID);

const LIVE_MATCH_FIXTURE: LiveMatch = {
  status: 'live',
  competition: '프리미어리그 · 10라운드',
  venue: '올드 트래퍼드',
  period: '후반',
  clock: "72'",
  home: { name: '맨유', code: 'MUN', score: 3, isUnited: true },
  away: { name: '첼시', code: 'CHE', score: 0, isUnited: false },
  lineups: {
    united: UNITED_LINEUP_FIXTURE,
    opponent: OPPONENT_LINEUP_FIXTURE,
  },
  commentary: [],
};

/** 맨유가 원정인 경기. 홈인 상대 팀이 왼쪽에 온다. */
const AWAY_UNITED_MATCH_FIXTURE: LiveMatch = {
  ...LIVE_MATCH_FIXTURE,
  home: { name: '첼시', code: 'CHE', score: 0, isUnited: false },
  away: { name: '맨유', code: 'MUN', score: 3, isUnited: true },
};

const CLOSED_MATCH_FIXTURE: LiveMatch = {
  ...LIVE_MATCH_FIXTURE,
  status: 'closed',
};

const UNITED_PITCH_TEAM_FIXTURE: PitchTeam = {
  side: 'united',
  team: LIVE_MATCH_FIXTURE.home,
  lineup: UNITED_LINEUP_FIXTURE,
};

const OPPONENT_PITCH_TEAM_FIXTURE: PitchTeam = {
  side: 'opponent',
  team: LIVE_MATCH_FIXTURE.away,
  lineup: OPPONENT_LINEUP_FIXTURE,
};

export {
  buildLineupFixture,
  LIVE_MATCH_FIXTURE,
  AWAY_UNITED_MATCH_FIXTURE,
  CLOSED_MATCH_FIXTURE,
  UNITED_LINEUP_FIXTURE,
  OPPONENT_LINEUP_FIXTURE,
  UNITED_PITCH_TEAM_FIXTURE,
  OPPONENT_PITCH_TEAM_FIXTURE,
};
