import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LiveLoadingView } from '@pages/live/ui/LiveLoadingView/LiveLoadingView';

afterEach(cleanup);

describe('LiveLoadingView', () => {
  it('불러오는 중임을 접근성 이름과 aria-busy로 알린다', () => {
    render(<LiveLoadingView />);
    const main = screen.getByRole('main', { name: '라이브 경기를 불러오는 중' });
    expect(main).toHaveAttribute('aria-busy', 'true');
  });
});
