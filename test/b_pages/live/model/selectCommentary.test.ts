import { describe, expect, it } from 'vitest';

import { selectCommentary } from '@pages/live/model/selectCommentary';
import { COMMENTARY_FIXTURE } from '@test/fixtures/liveMatch';

const ids = (entries: typeof COMMENTARY_FIXTURE) =>
  entries.map((entry) => entry.id);

describe('selectCommentary', () => {
  it('all이면 모든 항목을 그대로 돌려준다', () => {
    expect(selectCommentary(COMMENTARY_FIXTURE, 'all')).toBe(
      COMMENTARY_FIXTURE
    );
  });

  it('united면 맨유 항목과 중립 항목만 남긴다', () => {
    expect(ids(selectCommentary(COMMENTARY_FIXTURE, 'united'))).toEqual([
      'sub-60',
      'goal-58',
      'half-time',
    ]);
  });

  it('opponent면 상대 항목과 중립 항목만 남긴다', () => {
    expect(ids(selectCommentary(COMMENTARY_FIXTURE, 'opponent'))).toEqual([
      'half-time',
      'yellow-40',
      'chance-12',
    ]);
  });

  it('필터링해도 원래 순서를 유지한다', () => {
    const result = ids(selectCommentary(COMMENTARY_FIXTURE, 'united'));
    const original = ids(COMMENTARY_FIXTURE);
    expect(result).toEqual(original.filter((id) => result.includes(id)));
  });

  it('원본 배열을 바꾸지 않는다', () => {
    const before = ids(COMMENTARY_FIXTURE);
    selectCommentary(COMMENTARY_FIXTURE, 'opponent');
    expect(ids(COMMENTARY_FIXTURE)).toEqual(before);
  });

  it('빈 목록은 빈 목록이다', () => {
    expect(selectCommentary([], 'united')).toEqual([]);
  });
});
