import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LineupNotice } from '@pages/live/ui/LineupNotice/LineupNotice';

afterEach(cleanup);

describe('LineupNotice', () => {
  it('라인업 영역 안에 발표 전 안내를 보여준다', () => {
    render(<LineupNotice />);
    expect(screen.getByRole('region', { name: '라인업' })).toHaveTextContent(
      '라인업이 아직 발표되지 않았습니다.'
    );
  });
});
