import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { CommentaryPane } from '@pages/live/ui/CommentaryPane/CommentaryPane';
import {
  COMMENTARY_FIXTURE,
  OPPONENT_PITCH_TEAM_FIXTURE,
  UNITED_PITCH_TEAM_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

const renderPane = (
  props: Partial<Parameters<typeof CommentaryPane>[0]> = {}
) =>
  render(
    <CommentaryPane
      entries={COMMENTARY_FIXTURE}
      leftTeam={UNITED_PITCH_TEAM_FIXTURE}
      rightTeam={OPPONENT_PITCH_TEAM_FIXTURE}
      filter="all"
      selectedEntryId={null}
      onFilterChange={vi.fn()}
      onSelectEntry={vi.fn()}
      {...props}
    />
  );

describe('CommentaryPane', () => {
  it('문자중계 제목과 영역을 렌더한다', () => {
    renderPane();
    expect(
      screen.getByRole('heading', { level: 2, name: '문자중계' })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '문자중계' })).toBeInTheDocument();
  });

  it('항목을 순서대로 한 줄 목록으로 렌더한다', () => {
    renderPane();
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(5);
    expect(items[0]).toHaveTextContent("60'");
    expect(items[4]).toHaveTextContent("12'");
  });

  it('중립 항목은 버튼 없이, 나머지는 버튼으로 렌더한다', () => {
    renderPane();
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(4);
    expect(screen.getByText('전반 종료.').closest('button')).toBeNull();
  });

  it('필터 옵션은 전체, 왼쪽 팀, 오른쪽 팀 순서다', () => {
    renderPane();
    const group = screen.getByRole('radiogroup', { name: '중계 필터' });
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.textContent)
    ).toEqual(['전체', '맨유', '첼시']);
  });

  it('왼쪽 팀이 상대이면 필터 순서도 바뀐다', () => {
    renderPane({
      leftTeam: OPPONENT_PITCH_TEAM_FIXTURE,
      rightTeam: UNITED_PITCH_TEAM_FIXTURE,
    });
    const group = screen.getByRole('radiogroup', { name: '중계 필터' });
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.textContent)
    ).toEqual(['전체', '첼시', '맨유']);
  });

  it('현재 필터를 선택된 옵션으로 표시한다', () => {
    renderPane({ filter: 'opponent' });
    expect(screen.getByRole('radio', { name: '첼시' })).toBeChecked();
  });

  it('필터를 바꾸면 onFilterChange를 부른다', async () => {
    const onFilterChange = vi.fn();
    renderPane({ onFilterChange });

    await userEvent.click(screen.getByRole('radio', { name: '맨유' }));

    expect(onFilterChange).toHaveBeenCalledWith('united');
  });

  it('선택한 항목만 aria-pressed true다', () => {
    renderPane({ selectedEntryId: 'goal-58' });
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.getByRole('button', { pressed: true })).toHaveTextContent(
      "58'"
    );
  });

  it('항목을 누르면 항목 id로 onSelectEntry를 부른다', async () => {
    const onSelectEntry = vi.fn();
    renderPane({ onSelectEntry });

    await userEvent.click(screen.getByText('상대 선수가 경고를 받습니다.'));

    expect(onSelectEntry).toHaveBeenCalledWith('yellow-40');
  });

  it('항목이 없으면 빈 목록이다', () => {
    renderPane({ entries: [] });
    expect(within(screen.getByRole('list')).queryAllByRole('listitem')).toEqual(
      []
    );
  });
});
