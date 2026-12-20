import { describe, expect, it } from 'vitest';

import { selectHighlightState } from '@pages/live/model/selectHighlightState';

const VISIBLE = [1, 2, 3];

describe('selectHighlightState', () => {
  it('강조할 선수가 없으면 모두 none이다', () => {
    expect(
      selectHighlightState({
        playerId: 1,
        highlightedPlayerIds: [],
        visiblePlayerIds: VISIBLE,
      })
    ).toBe('none');
  });

  it('강조 대상이 이 영역에 있으면 대상은 focused, 나머지는 dimmed다', () => {
    const params = { highlightedPlayerIds: [2], visiblePlayerIds: VISIBLE };

    expect(selectHighlightState({ playerId: 2, ...params })).toBe('focused');
    expect(selectHighlightState({ playerId: 1, ...params })).toBe('dimmed');
  });

  it('강조 대상이 여럿이면 모두 focused다', () => {
    const params = { highlightedPlayerIds: [1, 3], visiblePlayerIds: VISIBLE };

    expect(selectHighlightState({ playerId: 1, ...params })).toBe('focused');
    expect(selectHighlightState({ playerId: 3, ...params })).toBe('focused');
    expect(selectHighlightState({ playerId: 2, ...params })).toBe('dimmed');
  });

  it('강조 대상이 이 영역에 하나도 없으면 흐리게 하지 않는다', () => {
    expect(
      selectHighlightState({
        playerId: 1,
        highlightedPlayerIds: [99],
        visiblePlayerIds: VISIBLE,
      })
    ).toBe('none');
  });
});
