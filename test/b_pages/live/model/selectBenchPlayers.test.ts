import { describe, expect, it } from 'vitest';

import { selectBenchPlayers } from '@pages/live/model/selectBenchPlayers';
import type { LineupPlayer } from '@pages/live/model/types';
import { UNITED_LINEUP_FIXTURE } from '@test/fixtures/liveMatch';

const withMarks = (
  player: LineupPlayer,
  marks: LineupPlayer['marks']
): LineupPlayer => ({ ...player, marks });

describe('selectBenchPlayers', () => {
  it('교체가 없으면 후보만 돌려준다', () => {
    expect(selectBenchPlayers(UNITED_LINEUP_FIXTURE)).toEqual(
      UNITED_LINEUP_FIXTURE.substitutes
    );
  });

  it('교체로 나간 선발 선수를 후보 뒤에 붙인다', () => {
    const subbedOff = withMarks(UNITED_LINEUP_FIXTURE.starters[5], [
      { type: 'subOut', minute: "60'" },
    ]);
    const starters = UNITED_LINEUP_FIXTURE.starters.map((player) =>
      player.id === subbedOff.id ? subbedOff : player
    );

    const result = selectBenchPlayers({
      substitutes: UNITED_LINEUP_FIXTURE.substitutes,
      starters,
    });

    expect(result.map((player) => player.id)).toEqual([
      ...UNITED_LINEUP_FIXTURE.substitutes.map((player) => player.id),
      subbedOff.id,
    ]);
  });

  it('경고만 받은 선발 선수는 넣지 않는다', () => {
    const booked = withMarks(UNITED_LINEUP_FIXTURE.starters[3], [
      { type: 'yellowCard', minute: "34'" },
    ]);

    const result = selectBenchPlayers({
      substitutes: [],
      starters: [booked],
    });

    expect(result).toEqual([]);
  });
});
