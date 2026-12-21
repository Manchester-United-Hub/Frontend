import type { HighlightState } from './types';

interface SelectHighlightStateParams {
  playerId: number;
  highlightedPlayerIds: readonly number[];
  visiblePlayerIds: readonly number[];
}

/** 강조 대상이 이 영역에 하나도 없으면 흐리게 하지 않는다. 다른 영역의 선택 때문에 이 영역이 어두워지면 안 된다. */
const selectHighlightState = ({
  playerId,
  highlightedPlayerIds,
  visiblePlayerIds,
}: SelectHighlightStateParams): HighlightState => {
  const hasTarget = visiblePlayerIds.some((id) =>
    highlightedPlayerIds.includes(id)
  );
  if (!hasTarget) return 'none';
  return highlightedPlayerIds.includes(playerId) ? 'focused' : 'dimmed';
};

export { selectHighlightState, type SelectHighlightStateParams };
