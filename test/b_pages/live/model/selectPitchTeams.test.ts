import { describe, expect, it } from 'vitest';

import { selectPitchTeams } from '@pages/live/model/selectPitchTeams';
import {
  AWAY_UNITED_MATCH_FIXTURE,
  LIVE_MATCH_FIXTURE,
} from '@test/fixtures/liveMatch';

describe('selectPitchTeams', () => {
  it('맨유가 홈이면 맨유가 왼쪽, 상대가 오른쪽이다', () => {
    const [left, right] = selectPitchTeams(LIVE_MATCH_FIXTURE);

    expect(left.side).toBe('united');
    expect(left.team.name).toBe('맨유');
    expect(right.side).toBe('opponent');
    expect(right.team.name).toBe('첼시');
  });

  it('맨유가 원정이면 홈인 상대가 왼쪽에 온다', () => {
    const [left, right] = selectPitchTeams(AWAY_UNITED_MATCH_FIXTURE);

    expect(left.side).toBe('opponent');
    expect(left.team.name).toBe('첼시');
    expect(right.side).toBe('united');
    expect(right.team.name).toBe('맨유');
  });

  it('각 팀에 해당 side의 라인업을 연결한다', () => {
    const [left, right] = selectPitchTeams(AWAY_UNITED_MATCH_FIXTURE);

    expect(left.lineup).toBe(AWAY_UNITED_MATCH_FIXTURE.lineups.opponent);
    expect(right.lineup).toBe(AWAY_UNITED_MATCH_FIXTURE.lineups.united);
  });
});
