import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import type { CommentaryEntry } from '@pages/live/model/types';
import { CommentaryItem } from '@pages/live/ui/CommentaryPane/CommentaryItem';

afterEach(cleanup);

const GOAL: CommentaryEntry = {
  id: 'goal-58',
  minute: "58'",
  side: 'united',
  kind: 'goal',
  text: '맨유가 골을 넣습니다.',
  playerIds: [1],
};

const renderItem = (
  props: Partial<Parameters<typeof CommentaryItem>[0]> = {}
) =>
  render(
    <ol>
      <CommentaryItem
        entry={GOAL}
        side="united"
        isSelected={false}
        onSelect={vi.fn()}
        {...props}
      />
    </ol>
  );

describe('CommentaryItem', () => {
  it('시간, 종류 제목, 본문을 렌더한다', () => {
    renderItem();
    const button = screen.getByRole('button');
    expect(button).toHaveTextContent("58'");
    expect(button).toHaveTextContent('골');
    expect(button).toHaveTextContent('맨유가 골을 넣습니다.');
  });

  it('종류별 제목을 보여준다', () => {
    const titles = {
      penalty: '페널티킥',
      yellowCard: '경고',
      redCard: '퇴장',
      sub: '교체',
      chance: '찬스',
    } as const;

    Object.entries(titles).forEach(([kind, title]) => {
      const { unmount } = renderItem({
        entry: { ...GOAL, kind: kind as CommentaryEntry['kind'] },
      });
      expect(screen.getByRole('button')).toHaveTextContent(title);
      unmount();
    });
  });

  it('맨유 항목은 red, 상대 항목은 foreground 왼쪽 테두리다', () => {
    const { unmount } = renderItem({ side: 'united' });
    expect(screen.getByRole('button')).toHaveClass('border-united-red');
    unmount();

    renderItem({ side: 'opponent' });
    expect(screen.getByRole('button')).toHaveClass('border-foreground');
  });

  it('골 본문은 굵게, 다른 종류는 굵지 않게 표시한다', () => {
    const { unmount } = renderItem();
    expect(screen.getByText('맨유가 골을 넣습니다.')).toHaveClass('font-bold');
    unmount();

    renderItem({ entry: { ...GOAL, kind: 'chance', text: '찬스입니다.' } });
    expect(screen.getByText('찬스입니다.')).not.toHaveClass('font-bold');
  });

  it('선택 상태를 aria-pressed로 알린다', () => {
    const { rerender } = renderItem({ isSelected: false });
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    rerender(
      <ol>
        <CommentaryItem
          entry={GOAL}
          side="united"
          isSelected
          onSelect={vi.fn()}
        />
      </ol>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button')).toHaveClass('bg-card-yellow/25');
  });

  it('누르면 항목 id로 onSelect를 부른다', async () => {
    const onSelect = vi.fn();
    renderItem({ onSelect });

    await userEvent.click(screen.getByRole('button'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('goal-58');
  });

  it('키보드 Enter로도 선택할 수 있다', async () => {
    const onSelect = vi.fn();
    renderItem({ onSelect });

    screen.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');

    expect(onSelect).toHaveBeenCalledWith('goal-58');
  });
});
