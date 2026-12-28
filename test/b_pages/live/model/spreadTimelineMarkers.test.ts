import { describe, expect, it } from 'vitest';

import { spreadTimelineMarkers } from '@pages/live/model/spreadTimelineMarkers';

const percents = (markers: ReturnType<typeof spreadTimelineMarkers>) =>
  markers.map((marker) => marker.percent);

describe('spreadTimelineMarkers', () => {
  it('간격이 충분하면 위치를 바꾸지 않는다', () => {
    const markers = [
      { id: 'a', percent: 10 },
      { id: 'b', percent: 30 },
    ];
    expect(spreadTimelineMarkers(markers, 4)).toEqual(markers);
  });

  it('가까운 마커는 최소 간격만큼 뒤로 민다', () => {
    const result = spreadTimelineMarkers(
      [
        { id: 'a', percent: 24.4 },
        { id: 'b', percent: 25.6 },
      ],
      4
    );
    expect(percents(result)).toEqual([24.4, 28.4]);
  });

  it('막대 끝에 몰리면 앞쪽을 당겨 100을 넘지 않게 한다', () => {
    const result = spreadTimelineMarkers(
      [
        { id: 'a', percent: 100 },
        { id: 'b', percent: 100 },
        { id: 'c', percent: 100 },
      ],
      4
    );
    expect(percents(result)).toEqual([92, 96, 100]);
  });

  it('입력 순서와 관계없이 시간순으로 정렬해 돌려준다', () => {
    const result = spreadTimelineMarkers(
      [
        { id: 'late', percent: 80 },
        { id: 'early', percent: 10 },
      ],
      4
    );
    expect(result.map((marker) => marker.id)).toEqual(['early', 'late']);
  });

  it('원본 배열을 바꾸지 않는다', () => {
    const markers = [
      { id: 'a', percent: 50 },
      { id: 'b', percent: 51 },
    ];
    spreadTimelineMarkers(markers, 4);
    expect(markers).toEqual([
      { id: 'a', percent: 50 },
      { id: 'b', percent: 51 },
    ]);
  });

  it('마커가 없으면 빈 배열이다', () => {
    expect(spreadTimelineMarkers([], 4)).toEqual([]);
  });
});
