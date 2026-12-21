import { describe, expect, it } from 'vitest';

import { toTimelinePercent } from '@pages/live/model/toTimelinePercent';

describe('toTimelinePercent', () => {
  it('분을 90분 기준 백분율로 바꾼다', () => {
    expect(toTimelinePercent("45'")).toBe(50);
    expect(toTimelinePercent("67'")).toBe(74.44);
    expect(toTimelinePercent("1'")).toBe(1.11);
  });

  it('추가 시간은 기준 분에 모은다', () => {
    expect(toTimelinePercent("45+2'")).toBe(50);
    expect(toTimelinePercent("90+3'")).toBe(100);
  });

  it('90분을 넘는 값은 막대 끝(100)에 붙인다', () => {
    expect(toTimelinePercent("105'")).toBe(100);
  });

  it('읽을 수 없는 값은 0이다', () => {
    expect(toTimelinePercent('')).toBe(0);
    expect(toTimelinePercent('HT')).toBe(0);
  });
});
