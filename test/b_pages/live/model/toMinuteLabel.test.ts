import { describe, expect, it } from 'vitest';

import { toMinuteLabel } from '@pages/live/model/toMinuteLabel';

describe('toMinuteLabel', () => {
  it('추가 시간이 없으면 분만 쓴다', () => {
    expect(toMinuteLabel(34)).toBe("34'");
    expect(toMinuteLabel(34, null)).toBe("34'");
    expect(toMinuteLabel(34, 0)).toBe("34'");
  });

  it('추가 시간이 있으면 더해서 쓴다', () => {
    expect(toMinuteLabel(45, 3)).toBe("45+3'");
  });
});
