import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { FocusCaption } from '@pages/live/ui/CommentaryPane/FocusCaption';
import { COMMENTARY_FIXTURE } from '@test/fixtures/liveMatch';

afterEach(cleanup);

const GOAL = COMMENTARY_FIXTURE[1];

describe('FocusCaption', () => {
  it('선택이 없으면 안내 문구만 보여주고 해제 버튼은 없다', () => {
    render(<FocusCaption entry={null} onClear={vi.fn()} />);
    expect(
      screen.getByText('중계 항목을 누르면 관련 선수가 피치에 표시됩니다.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('선택한 항목의 시간과 본문을 보여준다', () => {
    render(<FocusCaption entry={GOAL} onClear={vi.fn()} />);
    expect(screen.getByText("58'")).toBeInTheDocument();
    expect(screen.getByText('맨유가 골을 넣습니다.')).toBeInTheDocument();
    expect(
      screen.queryByText('중계 항목을 누르면 관련 선수가 피치에 표시됩니다.')
    ).toBeNull();
  });

  it('바뀐 내용을 스크린리더가 읽도록 polite live 영역이다', () => {
    const { container } = render(<FocusCaption entry={null} onClear={vi.fn()} />);
    expect(container.firstChild).toHaveAttribute('aria-live', 'polite');
  });

  it('선택 해제를 누르면 onClear를 부른다', async () => {
    const onClear = vi.fn();
    render(<FocusCaption entry={GOAL} onClear={onClear} />);

    await userEvent.click(screen.getByRole('button', { name: '선택 해제' }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
