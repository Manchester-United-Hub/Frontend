import { describe, expect, it } from 'vitest';

import { toLiveMatch } from '@pages/live/model/toLiveMatch';
import {
  OPPONENT_ID,
  STREAM_EVENTS_FIXTURE,
  STREAM_INFO_FIXTURE,
  STREAM_LINEUP_FIXTURE,
  UNITED_ID,
} from '@test/fixtures/liveStream';

const FULL = {
  info: STREAM_INFO_FIXTURE,
  events: STREAM_EVENTS_FIXTURE,
  lineup: STREAM_LINEUP_FIXTURE,
};

describe('toLiveMatch', () => {
  it('경기 정보를 스코어보드 값으로 바꾼다', () => {
    expect(toLiveMatch(FULL)).toMatchObject({
      status: 'live',
      period: '후반',
      clock: "67'",
      competition: '프리미어리그 · 15라운드',
      venue: 'Old Trafford',
      home: { name: 'Manchester United', code: 'MAN', score: 1, isUnited: true },
      away: { name: 'Liverpool', code: 'LIV', score: 0, isUnited: false },
    });
  });

  it('추가 시간이면 45+2 형태의 시계를 쓴다', () => {
    const match = toLiveMatch({
      ...FULL,
      info: { ...STREAM_INFO_FIXTURE, status: '1H', elapsed: 45, extra: 2 },
    });
    expect(match.clock).toBe("45+2'");
  });

  it('정규 시즌이 아닌 라운드 이름은 그대로 쓴다', () => {
    const match = toLiveMatch({
      ...FULL,
      info: { ...STREAM_INFO_FIXTURE, round: { name: 'Quarter-finals' } },
    });
    expect(match.competition).toBe('Quarter-finals');
  });

  it('경기 전에는 시계 자리에 킥오프 시각을 쓰고 점수는 0으로 둔다', () => {
    const match = toLiveMatch({
      info: {
        ...STREAM_INFO_FIXTURE,
        status: 'NS',
        elapsed: null,
        score: null,
      },
      events: { matchId: STREAM_INFO_FIXTURE.matchId, events: [] },
      lineup: null,
    });

    expect(match).toMatchObject({
      status: 'upcoming',
      period: '경기 전',
      clock: '12월 1일 20:00',
      home: { score: 0 },
      away: { score: 0 },
      commentary: [],
    });
  });

  it('종료 후에는 elapsed가 없어도 종료 상태로 바꾼다', () => {
    const match = toLiveMatch({
      ...FULL,
      info: { ...STREAM_INFO_FIXTURE, status: 'FT', elapsed: null },
    });
    expect(match).toMatchObject({ status: 'finished', period: '경기 종료' });
  });

  it('경기장·라운드 정보가 없으면 빈 문자열이다', () => {
    const match = toLiveMatch({
      ...FULL,
      info: { ...STREAM_INFO_FIXTURE, venue: null, round: null },
    });
    expect(match).toMatchObject({ venue: '', competition: '' });
  });

  it('라인업을 맨유/상대 기준으로 나눠 담고 hasLineups를 켠다', () => {
    const match = toLiveMatch(FULL);
    expect(match.hasLineups).toBe(true);
    expect(match.lineups.united.formation).toBe('4-3-3');
    expect(match.lineups.opponent.formation).toBe('4-4-2');
  });

  it('맨유가 원정이면 원정 라인업이 united에 들어간다', () => {
    const swapped = toLiveMatch({
      info: {
        ...STREAM_INFO_FIXTURE,
        homeTeam: { ...STREAM_INFO_FIXTURE.awayTeam },
        awayTeam: { ...STREAM_INFO_FIXTURE.homeTeam },
      },
      events: FULL.events,
      lineup: {
        ...STREAM_LINEUP_FIXTURE,
        home: { ...STREAM_LINEUP_FIXTURE.home!, teamId: OPPONENT_ID },
        away: { ...STREAM_LINEUP_FIXTURE.away!, teamId: UNITED_ID },
      },
    });

    expect(swapped.home.isUnited).toBe(false);
    expect(swapped.lineups.opponent.formation).toBe('4-3-3');
    expect(swapped.lineups.united.formation).toBe('4-4-2');
  });

  it('라인업이 NOT_AVAILABLE이거나 아직 없으면 hasLineups는 꺼지고 빈 라인업이다', () => {
    const unavailable = toLiveMatch({
      ...FULL,
      lineup: { ...STREAM_LINEUP_FIXTURE, lineupStatus: 'NOT_AVAILABLE' },
    });
    const missing = toLiveMatch({ ...FULL, lineup: null });

    [unavailable, missing].forEach((match) => {
      expect(match.hasLineups).toBe(false);
    });
    expect(missing.lineups.united.onPitch).toEqual([]);
  });

  it('이벤트를 중계 항목으로 바꾸고 팀 구분을 붙인다', () => {
    const { commentary } = toLiveMatch(FULL);
    expect(commentary.map((entry) => [entry.kind, entry.side])).toEqual([
      ['sub', 'united'],
      ['yellowCard', 'opponent'],
      ['goal', 'united'],
    ]);
  });

  it('이벤트가 아직 없으면 중계는 빈 배열이다', () => {
    expect(toLiveMatch({ ...FULL, events: null }).commentary).toEqual([]);
  });
});
