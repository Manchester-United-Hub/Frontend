import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import type { CommentaryEntry } from '@pages/live/model/types';
import { PeriodNote } from '@pages/live/ui/CommentaryPane/PeriodNote';

afterEach(cleanup);

const ENTRY: CommentaryEntry = {
  id: 'half-time',
  minute: "45+2'",
  side: 'neutral',
  kind: 'period',
  text: '전반 종료.',
  playerIds: [],
};

describe('PeriodNote', () => {
  it('시간과 본문을 목록 항목으로 렌더한다', () => {
    render(
      <ol>
        <PeriodNote entry={ENTRY} />
      </ol>
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent("45+2'");
    expect(item).toHaveTextContent('전반 종료.');
  });

  it('선택할 수 없는 항목이라 버튼이 없다', () => {
    render(
      <ol>
        <PeriodNote entry={ENTRY} />
      </ol>
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
