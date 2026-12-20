import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import type { PitchTeam } from '@pages/live/model/types';
import { BenchPanel } from '@pages/live/ui/BenchPanel/BenchPanel';
import {
  OPPONENT_PITCH_TEAM_FIXTURE,
  UNITED_PITCH_TEAM_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

const SUB_ON = UNITED_PITCH_TEAM_FIXTURE.lineup.substitutes[0];
const SUB_OFF = UNITED_PITCH_TEAM_FIXTURE.lineup.starters[5];

const UNITED_WITH_SUBSTITUTION: PitchTeam = {
  ...UNITED_PITCH_TEAM_FIXTURE,
  lineup: {
    ...UNITED_PITCH_TEAM_FIXTURE.lineup,
    starters: UNITED_PITCH_TEAM_FIXTURE.lineup.starters.map((player) =>
      player.id === SUB_OFF.id
        ? { ...player, marks: [{ type: 'subOut', minute: "60'" }] }
        : player
    ),
    substitutes: [
      { ...SUB_ON, marks: [{ type: 'subIn', minute: "60'" }] },
      ...UNITED_PITCH_TEAM_FIXTURE.lineup.substitutes.slice(1),
    ],
  },
};

describe('BenchPanel', () => {
  it('팀 이름이 들어간 후보 영역과 제목을 렌더한다', () => {
    render(<BenchPanel teamEntry={UNITED_PITCH_TEAM_FIXTURE} align="start" />);

    expect(screen.getByRole('region', { name: '맨유 후보' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '맨유 후보' })
    ).toBeInTheDocument();
  });

  it('후보 선수의 번호와 이름을 보여준다', () => {
    render(<BenchPanel teamEntry={UNITED_PITCH_TEAM_FIXTURE} align="start" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText(SUB_ON.name)).toBeInTheDocument();
    expect(screen.getByText(String(SUB_ON.number))).toBeInTheDocument();
  });

  it('교체 투입·아웃 선수에 분 표시를 붙이고 스크린리더에 읽어 준다', () => {
    render(<BenchPanel teamEntry={UNITED_WITH_SUBSTITUTION} align="start" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText("교체 투입 60'")).toBeInTheDocument();
    expect(screen.getByText("교체 아웃 60'")).toBeInTheDocument();
    expect(screen.getByText(SUB_OFF.name)).toBeInTheDocument();
  });

  it('상대 팀 번호 원은 foreground 테두리다', () => {
    render(
      <BenchPanel teamEntry={OPPONENT_PITCH_TEAM_FIXTURE} align="start" />
    );
    const firstSub = OPPONENT_PITCH_TEAM_FIXTURE.lineup.substitutes[0];

    expect(screen.getByText(String(firstSub.number))).toHaveClass(
      'border-foreground'
    );
  });

  it('align end면 제목과 목록을 오른쪽으로 붙인다', () => {
    render(<BenchPanel teamEntry={UNITED_PITCH_TEAM_FIXTURE} align="end" />);

    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-right');
    expect(screen.getByRole('list')).toHaveClass('justify-end');
  });

  it('후보 선수를 강조하면 그 칩을 강조하고 나머지는 흐리게 한다', () => {
    render(
      <BenchPanel
        teamEntry={UNITED_WITH_SUBSTITUTION}
        align="start"
        highlightedPlayerIds={[SUB_ON.id]}
      />
    );

    expect(screen.getByText(SUB_ON.name).closest('li')).toHaveClass(
      'ring-card-yellow'
    );
    expect(screen.getByText(SUB_OFF.name).closest('li')).toHaveClass(
      'opacity-45'
    );
  });

  it('교체로 나간 선수도 강조할 수 있다', () => {
    render(
      <BenchPanel
        teamEntry={UNITED_WITH_SUBSTITUTION}
        align="start"
        highlightedPlayerIds={[SUB_OFF.id]}
      />
    );

    expect(screen.getByText(SUB_OFF.name).closest('li')).toHaveClass(
      'ring-card-yellow'
    );
  });

  it('강조 대상이 이 팀 후보에 없으면 아무도 흐리게 하지 않는다', () => {
    render(
      <BenchPanel
        teamEntry={UNITED_PITCH_TEAM_FIXTURE}
        align="start"
        highlightedPlayerIds={[99999]}
      />
    );

    screen
      .getAllByRole('listitem')
      .forEach((item) => expect(item).not.toHaveClass('opacity-45'));
  });

  it('제목 버튼이 접힌 상태로 시작하고 누르면 펼쳐진다', () => {
    render(<BenchPanel teamEntry={UNITED_PITCH_TEAM_FIXTURE} align="start" />);
    const toggle = screen.getByRole('button', { name: '맨유 후보' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('list')).toHaveClass('max-md:not-data-open:hidden');

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toHaveAttribute('data-open');
  });

  it('데스크톱에서는 토글 버튼이 클릭되지 않고 화살표도 숨긴다', () => {
    render(<BenchPanel teamEntry={UNITED_PITCH_TEAM_FIXTURE} align="start" />);

    expect(screen.getByRole('button', { name: '맨유 후보' })).toHaveClass(
      'md:pointer-events-none'
    );
  });
});
