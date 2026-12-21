import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { selectPitchTeams } from '@pages/live/model/selectPitchTeams';
import { PitchBoard } from '@pages/live/ui/PitchBoard/PitchBoard';
import {
  AWAY_UNITED_MATCH_FIXTURE,
  LIVE_MATCH_FIXTURE,
  OPPONENT_LINEUP_FIXTURE,
  UNITED_LINEUP_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

const renderBoard = (
  match = LIVE_MATCH_FIXTURE,
  highlightedPlayerIds?: readonly number[]
) => {
  const [left, right] = selectPitchTeams(match);
  return render(
    <PitchBoard
      left={left}
      right={right}
      highlightedPlayerIds={highlightedPlayerIds}
    />
  );
};

describe('PitchBoard', () => {
  it('이름 있는 라인업 영역으로 렌더한다', () => {
    renderBoard();
    expect(screen.getByRole('region', { name: '라인업' })).toBeInTheDocument();
  });

  it('두 팀 선발 22명을 모두 렌더한다', () => {
    renderBoard();
    expect(screen.getAllByRole('listitem')).toHaveLength(22);
    expect(
      within(screen.getByRole('list', { name: '맨유 선발 4-3-3' })).getAllByRole(
        'listitem'
      )
    ).toHaveLength(11);
    expect(
      within(screen.getByRole('list', { name: '첼시 선발 4-4-2' })).getAllByRole(
        'listitem'
      )
    ).toHaveLength(11);
  });

  it('팀 이름과 포메이션 라벨을 보여준다', () => {
    renderBoard();
    expect(screen.getByText('맨유 4-3-3')).toBeInTheDocument();
    expect(screen.getByText('첼시 4-4-2')).toBeInTheDocument();
  });

  it('홈이 맨유이면 맨유 라벨이 먼저 온다', () => {
    renderBoard();
    const labels = screen
      .getAllByText(/^(맨유|첼시) \d-/)
      .map((label) => label.textContent);
    expect(labels).toEqual(['맨유 4-3-3', '첼시 4-4-2']);
  });

  it('맨유가 원정이면 홈인 상대 팀 라벨이 먼저 온다', () => {
    renderBoard(AWAY_UNITED_MATCH_FIXTURE);
    const labels = screen
      .getAllByText(/^(맨유|첼시) \d-/)
      .map((label) => label.textContent);
    expect(labels).toEqual(['첼시 4-4-2', '맨유 4-3-3']);
  });

  it('왼쪽 팀은 왼쪽 절반, 오른쪽 팀은 오른쪽 절반에 둔다', () => {
    renderBoard();
    const unitedGoalkeeper = screen
      .getByRole('list', { name: '맨유 선발 4-3-3' })
      .querySelector('li') as HTMLElement;
    const opponentGoalkeeper = screen
      .getByRole('list', { name: '첼시 선발 4-4-2' })
      .querySelector('li') as HTMLElement;

    expect(unitedGoalkeeper.style.getPropertyValue('--x')).toBe('5.5%');
    expect(opponentGoalkeeper.style.getPropertyValue('--x')).toBe('94.5%');
  });

  it('강조 대상이 없으면 어떤 선수도 흐리게 하지 않는다', () => {
    renderBoard();
    screen
      .getAllByRole('listitem')
      .forEach((item) => expect(item).not.toHaveClass('opacity-40'));
  });

  it('피치 위 선수를 강조하면 그 선수만 키우고 나머지 21명은 흐리게 한다', () => {
    const target = UNITED_LINEUP_FIXTURE.onPitch[5];
    renderBoard(LIVE_MATCH_FIXTURE, [target.id]);

    const items = screen.getAllByRole('listitem');
    expect(items.filter((item) => item.classList.contains('z-10'))).toHaveLength(
      1
    );
    expect(
      items.filter((item) => item.classList.contains('opacity-40'))
    ).toHaveLength(21);
    expect(screen.getByText(target.name).closest('li')).toHaveClass('z-10');
  });

  it('양 팀 선수를 함께 강조할 수 있다', () => {
    renderBoard(LIVE_MATCH_FIXTURE, [
      UNITED_LINEUP_FIXTURE.onPitch[10].id,
      OPPONENT_LINEUP_FIXTURE.onPitch[0].id,
    ]);

    const items = screen.getAllByRole('listitem');
    expect(items.filter((item) => item.classList.contains('z-10'))).toHaveLength(
      2
    );
  });

  it('강조 대상이 피치에 없으면(후보 등) 흐리게 하지 않는다', () => {
    renderBoard(LIVE_MATCH_FIXTURE, [UNITED_LINEUP_FIXTURE.substitutes[0].id]);

    screen
      .getAllByRole('listitem')
      .forEach((item) => expect(item).not.toHaveClass('opacity-40'));
  });
});
