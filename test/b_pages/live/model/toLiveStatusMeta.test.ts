import { describe, expect, it } from 'vitest';

import { toLiveStatusMeta } from '@pages/live/model/toLiveStatusMeta';

describe('toLiveStatusMeta', () => {
  it.each([
    ['NS', 'upcoming', '경기 전'],
    ['1H', 'live', '전반'],
    ['HT', 'live', '하프타임'],
    ['2H', 'live', '후반'],
    ['ET', 'live', '연장'],
    ['P', 'live', '승부차기'],
    ['FT', 'finished', '경기 종료'],
    ['AET', 'finished', '연장 종료'],
    ['PEN', 'finished', '승부차기 종료'],
  ])('%s → %s / %s', (code, status, period) => {
    expect(toLiveStatusMeta(code)).toEqual({ status, period });
  });

  it('모르는 코드는 진행 중으로 보고 라벨은 비운다', () => {
    expect(toLiveStatusMeta('???')).toEqual({ status: 'live', period: '' });
  });
});
