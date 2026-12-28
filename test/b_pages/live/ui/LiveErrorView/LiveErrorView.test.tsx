import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LiveErrorView } from '@pages/live/ui/LiveErrorView/LiveErrorView';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('LiveErrorView', () => {
  it('오류 제목과 안내를 보여준다', () => {
    render(<LiveErrorView />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '실시간 중계에 연결하지 못했습니다.',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('잠시 후 다시 시도해 주세요.')).toBeInTheDocument();
  });

  it('새로고침 버튼을 누르면 페이지를 다시 불러온다', () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { ...window.location, reload });
    render(<LiveErrorView />);
    fireEvent.click(screen.getByRole('button', { name: '새로고침' }));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
