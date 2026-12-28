import { describe, expect, it } from 'vitest';

import { toPitchPositions } from '@pages/live/model/toPitchPositions';
import type { LineupPlayer } from '@pages/live/model/types';
import { buildLineupFixture } from '@test/fixtures/liveMatch';

const createPlayer = (id: number, grid: string | null): LineupPlayer => ({
  id,
  number: id,
  name: `선수${id}`,
  nameEn: `Player ${id}`,
  position: 'MF',
  grid,
  marks: [],
});

const xOf = (positions: ReturnType<typeof toPitchPositions>, id: number) =>
  positions.find((position) => position.id === id)?.x;

describe('toPitchPositions', () => {
  describe('왼쪽 팀 4-3-3', () => {
    const { onPitch } = buildLineupFixture('4-3-3', 100);
    const positions = toPitchPositions(onPitch, 'left');

    it('선발 11명의 좌표를 입력 순서대로 돌려준다', () => {
      expect(positions).toHaveLength(11);
      expect(positions.map((position) => position.id)).toEqual(
        onPitch.map((player) => player.id)
      );
    });

    it('GK는 왼쪽 끝 중앙에 둔다', () => {
      expect(positions[0]).toEqual({ id: 100, x: 5.5, y: 50 });
    });

    it('줄마다 x가 GK 5.5%에서 최전방 44%까지 같은 간격으로 늘어난다', () => {
      const rowXs = [100, 101, 105, 108].map((id) => xOf(positions, id));
      expect(rowXs[0]).toBe(5.5);
      expect(rowXs[1]).toBeCloseTo(18.33, 2);
      expect(rowXs[2]).toBeCloseTo(31.17, 2);
      expect(rowXs[3]).toBe(44);
    });

    it('4명인 줄은 y를 가로 폭을 벌려 4등분한다', () => {
      const ys = [101, 102, 103, 104].map(
        (id) => positions.find((position) => position.id === id)?.y
      );
      expect(ys).toEqual([16.4, 38.8, 61.2, 83.6]);
    });

    it('3명인 줄은 가운데 선수가 y 50%에 온다', () => {
      expect(positions.find((position) => position.id === 106)?.y).toBe(50);
    });
  });

  it('4-2-3-1도 최전방이 하프라인을 넘지 않는다', () => {
    const { onPitch } = buildLineupFixture('4-2-3-1', 100);
    const positions = toPitchPositions(onPitch, 'left');

    expect(positions).toHaveLength(11);
    expect(Math.max(...positions.map((position) => position.x))).toBe(44);
    expect(new Set(positions.map((position) => position.x)).size).toBe(5);
  });

  it('오른쪽 팀은 왼쪽 팀 좌표를 180° 돌린 값이다', () => {
    const { onPitch } = buildLineupFixture('4-4-2', 200);
    const left = toPitchPositions(onPitch, 'left');
    const right = toPitchPositions(onPitch, 'right');

    right.forEach((position, index) => {
      expect(position.id).toBe(left[index].id);
      expect(position.x).toBeCloseTo(100 - left[index].x, 2);
      expect(position.y).toBeCloseTo(100 - left[index].y, 2);
    });
  });

  it('grid가 null이거나 형식이 틀린 선수는 결과에서 뺀다', () => {
    const players = [
      createPlayer(1, '1:1'),
      createPlayer(2, null),
      createPlayer(3, 'x'),
      createPlayer(4, '2-1'),
      createPlayer(5, ''),
      createPlayer(6, '2:2'),
    ];

    expect(
      toPitchPositions(players, 'left').map((position) => position.id)
    ).toEqual([1, 6]);
  });

  it('GK만 있으면 GK 자리에 둔다', () => {
    expect(toPitchPositions([createPlayer(1, '1:1')], 'left')).toEqual([
      { id: 1, x: 5.5, y: 50 },
    ]);
  });

  it('중간 줄이 비어도 있는 줄끼리 같은 간격으로 편다', () => {
    const positions = toPitchPositions(
      [createPlayer(1, '1:1'), createPlayer(2, '3:1')],
      'left'
    );

    expect(positions.map((position) => position.x)).toEqual([5.5, 44]);
  });

  it('선수가 없으면 빈 배열이다', () => {
    expect(toPitchPositions([], 'right')).toEqual([]);
  });
});
