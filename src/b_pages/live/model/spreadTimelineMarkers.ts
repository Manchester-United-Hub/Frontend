import { PITCH_FULL_PERCENT } from './configs';
import type { TimelineMarker } from './types';

/**
 * 가까운 분의 마커가 겹쳐 누를 수 없게 되는 것을 막는다. 정확한 분이 아니라 최소 간격만큼 밀린다.
 * 앞에서 뒤로 밀고, 막대 끝을 넘으면 다시 앞으로 당긴다.
 */
const spreadTimelineMarkers = (
  markers: TimelineMarker[],
  minGapPercent: number
): TimelineMarker[] => {
  const sorted = [...markers].sort((a, b) => a.percent - b.percent);

  const pushedForward = sorted.reduce<TimelineMarker[]>((spread, marker) => {
    const previous = spread.at(-1);
    const percent = previous
      ? Math.max(marker.percent, previous.percent + minGapPercent)
      : marker.percent;
    return [...spread, { ...marker, percent }];
  }, []);

  return pushedForward.reduceRight<TimelineMarker[]>((spread, marker) => {
    const next = spread[0];
    const limit = next ? next.percent - minGapPercent : PITCH_FULL_PERCENT;
    return [{ ...marker, percent: Math.min(marker.percent, limit) }, ...spread];
  }, []);
};

export { spreadTimelineMarkers };
