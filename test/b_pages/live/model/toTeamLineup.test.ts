import { describe, expect, it } from 'vitest';

import { toTeamLineup } from '@pages/live/model/toTeamLineup';
import {
  buildPlayer,
  OPPONENT_LINEUP_DTO,
  UNITED_LINEUP_DTO,
} from '@test/fixtures/liveStream';

describe('toTeamLineup', () => {
  const lineup = toTeamLineup(UNITED_LINEUP_DTO);
  const byId = (id: number) =>
    lineup.starters.concat(lineup.substitutes).find((player) => player.id === id);

  it('포메이션과 선발·후보를 옮긴다', () => {
    expect(lineup.formation).toBe('4-3-3');
    expect(lineup.starters.map((player) => player.id)).toEqual([1, 2, 3]);
    expect(lineup.substitutes.map((player) => player.id)).toEqual([11, 12]);
  });

  it('골·경고·교체 기록을 마크로 만든다', () => {
    expect(byId(2)?.marks).toEqual([
      { type: 'goal', minute: "34'" },
      { type: 'yellowCard', minute: "20'" },
    ]);
    expect(byId(11)?.marks).toEqual([{ type: 'subIn', minute: "60'" }]);
  });

  it('자책골은 골 마크로 달지 않는다', () => {
    expect(byId(3)?.marks).toEqual([{ type: 'subOut', minute: "60'" }]);
  });

  it('두 번째 경고는 퇴장 마크가 된다', () => {
    const opponent = toTeamLineup(OPPONENT_LINEUP_DTO);
    expect(opponent.starters[1].marks).toEqual([
      { type: 'redCard', minute: "70'" },
    ]);
  });

  it('교체로 나간 선수는 피치에서 빼고 들어온 선수가 그 자리(grid)를 이어받는다', () => {
    expect(lineup.onPitch.map((player) => player.id)).toEqual([1, 2, 11]);
    expect(lineup.onPitch.find((player) => player.id === 11)?.grid).toBe('2:2');
  });

  it('교체를 쓰지 않은 후보는 피치에 올리지 않는다', () => {
    expect(lineup.onPitch.some((player) => player.id === 12)).toBe(false);
  });

  it('들어왔다가 다시 나간 선수는 피치에 없고, 그 선수를 이은 선수가 자리를 이어받는다', () => {
    const chained = toTeamLineup({
      ...UNITED_LINEUP_DTO,
      startPlayers: [
        buildPlayer({
          playerId: 2,
          grid: '2:1',
          substitutions: [
            { direction: 'OUT', elapsedMinute: 50, counterpartPlayerId: 11 },
          ],
        }),
      ],
      substitutes: [
        buildPlayer({
          playerId: 11,
          substitutions: [
            { direction: 'IN', elapsedMinute: 50, counterpartPlayerId: 2 },
            { direction: 'OUT', elapsedMinute: 70, counterpartPlayerId: 12 },
          ],
        }),
        buildPlayer({
          playerId: 12,
          substitutions: [
            { direction: 'IN', elapsedMinute: 70, counterpartPlayerId: 11 },
          ],
        }),
      ],
    });

    expect(chained.onPitch.map((player) => [player.id, player.grid])).toEqual([
      [12, '2:1'],
    ]);
  });

  it('번호·포지션·포메이션이 비어 있어도 기본값으로 채운다', () => {
    const result = toTeamLineup({
      ...UNITED_LINEUP_DTO,
      formation: null,
      startPlayers: [
        buildPlayer({ playerId: 5, number: null, position: null, grid: '1:1' }),
      ],
      substitutes: [],
    });

    expect(result.formation).toBe('');
    expect(result.starters[0]).toMatchObject({ number: 0, position: '' });
  });

  it('선발에 grid가 없는 선수는 피치에서 뺀다', () => {
    const result = toTeamLineup({
      ...UNITED_LINEUP_DTO,
      startPlayers: [buildPlayer({ playerId: 5, grid: null })],
      substitutes: [],
    });

    expect(result.onPitch).toEqual([]);
    expect(result.starters).toHaveLength(1);
  });
});
