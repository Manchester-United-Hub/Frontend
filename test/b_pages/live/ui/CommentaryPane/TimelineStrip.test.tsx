import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { TimelineStrip } from '@pages/live/ui/CommentaryPane/TimelineStrip';
import { COMMENTARY_FIXTURE } from '@test/fixtures/liveMatch';

afterEach(cleanup);

const renderStrip = (
  props: Partial<Parameters<typeof TimelineStrip>[0]> = {}
) =>
  render(
    <TimelineStrip
      entries={COMMENTARY_FIXTURE}
      leftSide="united"
      rightSide="opponent"
      elapsedPercent={66.67}
      selectedEntryId={null}
      onSelect={vi.fn()}
      {...props}
    />
  );

describe('TimelineStrip', () => {
  it('이름 있는 그룹으로 렌더하고 좁은 화면에서는 숨긴다', () => {
    renderStrip();
    const group = screen.getByRole('group', { name: '시간대별 주요 장면' });
    expect(group).toHaveClass('hidden', 'md:block');
  });

  it('중립 항목을 빼고 장면마다 버튼을 하나씩 만든다', () => {
    renderStrip();
    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: "45+2' 진행" })).toBeNull();
  });

  it('버튼 이름에 분과 종류를 넣는다', () => {
    renderStrip();
    expect(screen.getByRole('button', { name: "58' 골" })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: "40' 경고" })).toBeInTheDocument();
  });

  it('위 줄은 왼쪽 팀(red), 아래 줄은 오른쪽 팀(foreground) 테두리다', () => {
    renderStrip();
    expect(screen.getByRole('button', { name: "58' 골" })).toHaveClass(
      'border-united-red',
      'top-1'
    );
    expect(screen.getByRole('button', { name: "40' 경고" })).toHaveClass(
      'border-foreground',
      'top-[46px]'
    );
  });

  it('왼쪽 팀이 상대이면 줄이 뒤바뀐다', () => {
    renderStrip({ leftSide: 'opponent', rightSide: 'united' });
    expect(screen.getByRole('button', { name: "40' 경고" })).toHaveClass(
      'top-1'
    );
    expect(screen.getByRole('button', { name: "58' 골" })).toHaveClass(
      'top-[46px]'
    );
  });

  it('분에 비례한 가로 위치에 놓는다', () => {
    renderStrip();
    expect(
      screen.getByRole('button', { name: "40' 경고" }).style.left
    ).toBe('44.44%');
  });

  it('흘러간 시간만큼 막대를 채운다', () => {
    const { container } = renderStrip({ elapsedPercent: 74.44 });
    const filled = Array.from(container.querySelectorAll('div')).find(
      (element) => element.style.width === '74.44%'
    );
    expect(filled).toBeDefined();
  });

  it('선택한 장면만 aria-pressed true다', () => {
    renderStrip({ selectedEntryId: 'goal-58' });
    const group = screen.getByRole('group');
    expect(within(group).getByRole('button', { name: "58' 골" })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      within(group).getByRole('button', { name: "40' 경고" })
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('누르면 항목 id로 onSelect를 부른다', async () => {
    const onSelect = vi.fn();
    renderStrip({ onSelect });

    await userEvent.click(screen.getByRole('button', { name: "12' 찬스" }));

    expect(onSelect).toHaveBeenCalledWith('chance-12');
  });

  it('항목이 없으면 버튼이 없다', () => {
    renderStrip({ entries: [] });
    expect(screen.queryByRole('button')).toBeNull();
  });
});
