/**
 * 라이브 경기 픽스처 — 화면 타입(LiveMatch)을 손으로 쓴 값이다.
 * 목데이터(mockData.ts)와 분리해 목데이터 수정이 테스트 기대값을 바꾸지 않게 한다.
 */

import type {
  CommentaryEntry,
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

/** 최신순. 맨유 골·교체, 상대 경고·찬스, 중립 진행을 한 건씩 담는다. */
const COMMENTARY_FIXTURE: CommentaryEntry[] = [
  {
    id: 'sub-60',
    minute: "60'",
    side: 'united',
    kind: 'sub',
    text: '후보 투입.',
    playerIds: [UNITED_FIRST_ID + BENCH_ID_OFFSET + 1, UNITED_FIRST_ID + 5],
  },
  {
    id: 'goal-58',
    minute: "58'",
    side: 'united',
    kind: 'goal',
    text: '맨유가 골을 넣습니다.',
    playerIds: [UNITED_FIRST_ID + 10, UNITED_FIRST_ID + 7],
  },
  {
    id: 'half-time',
    minute: "45+2'",
    side: 'neutral',
    kind: 'period',
    text: '전반 종료.',
    playerIds: [],
  },
  {
    id: 'yellow-40',
    minute: "40'",
    side: 'opponent',
    kind: 'yellowCard',
    text: '상대 선수가 경고를 받습니다.',
    playerIds: [OPPONENT_FIRST_ID + 3],
  },
  {
    id: 'chance-12',
    minute: "12'",
    side: 'opponent',
    kind: 'chance',
    text: '상대의 슈팅이 빗나갑니다.',
    playerIds: [OPPONENT_FIRST_ID + 6],
  },
];

const LIVE_MATCH_FIXTURE: LiveMatch = {
  status: 'live',
  competition: '프리미어리그 · 10라운드',
  venue: '올드 트래퍼드',
  period: '후반',
  clock: "72'",
  home: { name: '맨유', code: 'MUN', score: 3, isUnited: true },
  away: { name: '첼시', code: 'CHE', score: 0, isUnited: false },
  hasLineups: true,
  lineups: {
    united: UNITED_LINEUP_FIXTURE,
    opponent: OPPONENT_LINEUP_FIXTURE,
  },
  commentary: COMMENTARY_FIXTURE,
};

/** 맨유가 원정인 경기. 홈인 상대 팀이 왼쪽에 온다. */
const AWAY_UNITED_MATCH_FIXTURE: LiveMatch = {
  ...LIVE_MATCH_FIXTURE,
  home: { name: '첼시', code: 'CHE', score: 0, isUnited: false },
  away: { name: '맨유', code: 'MUN', score: 3, isUnited: true },
};

const UPCOMING_MATCH_FIXTURE: LiveMatch = {
  ...LIVE_MATCH_FIXTURE,
  status: 'upcoming',
  period: '경기 전',
  hasLineups: false,
  commentary: [],
};

const FINISHED_MATCH_FIXTURE: LiveMatch = {
  ...LIVE_MATCH_FIXTURE,
  status: 'finished',
  period: '경기 종료',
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
  COMMENTARY_FIXTURE,
  LIVE_MATCH_FIXTURE,
  AWAY_UNITED_MATCH_FIXTURE,
  UPCOMING_MATCH_FIXTURE,
  FINISHED_MATCH_FIXTURE,
  UNITED_LINEUP_FIXTURE,
  OPPONENT_LINEUP_FIXTURE,
  UNITED_PITCH_TEAM_FIXTURE,
  OPPONENT_PITCH_TEAM_FIXTURE,
};
