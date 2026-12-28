import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { LiveBoard } from '@pages/live/ui/LiveBoard/LiveBoard';
import {
  AWAY_UNITED_MATCH_FIXTURE,
  LIVE_MATCH_FIXTURE,
  FINISHED_MATCH_FIXTURE,
  OPPONENT_LINEUP_FIXTURE,
  UNITED_LINEUP_FIXTURE,
  UPCOMING_MATCH_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

const EMPTY_HINT = '중계 항목을 누르면 관련 선수가 피치에 표시됩니다.';

const pitchItems = () =>
  within(screen.getByRole('region', { name: '라인업' })).getAllByRole(
    'listitem'
  );
const focused = () =>
  pitchItems().filter((item) => item.classList.contains('z-10'));
const dimmed = () =>
  pitchItems().filter((item) => item.classList.contains('opacity-40'));

const clickEntry = (text: string) =>
  userEvent.click(
    within(screen.getByRole('region', { name: '문자중계' })).getByText(text)
  );

describe('LiveBoard', () => {
  it('피치, 후보 명단, 캡션, 타임라인, 중계를 한 화면에 렌더한다', () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    expect(screen.getByRole('region', { name: '라인업' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '맨유 후보' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '첼시 후보' })).toBeInTheDocument();
    expect(screen.getByText(EMPTY_HINT)).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: '시간대별 주요 장면' })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '문자중계' })).toBeInTheDocument();
  });

  it('처음에는 선택이 없어 피치의 누구도 흐리지 않다', () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);
    expect(focused()).toHaveLength(0);
    expect(dimmed()).toHaveLength(0);
  });

  it('중계 항목을 누르면 관련 선수가 피치에서 강조되고 나머지는 흐려진다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');

    expect(focused()).toHaveLength(2);
    expect(dimmed()).toHaveLength(20);
    expect(
      screen.getByText(UNITED_LINEUP_FIXTURE.onPitch[10].name).closest('li')
    ).toHaveClass('z-10');
  });

  it('선택한 항목을 캡션에 보여준다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');

    expect(screen.queryByText(EMPTY_HINT)).toBeNull();
    expect(
      screen.getByRole('button', { name: '선택 해제' }).parentElement
    ).toHaveTextContent('맨유가 골을 넣습니다.');
  });

  it('후보 명단의 선수도 함께 강조한다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('후보 투입.');

    const bench = within(screen.getByRole('region', { name: '맨유 후보' }));
    const substitute = UNITED_LINEUP_FIXTURE.substitutes[1];
    expect(bench.getByText(substitute.name).closest('li')).toHaveClass(
      'ring-card-yellow'
    );
    expect(
      bench
        .getByText(UNITED_LINEUP_FIXTURE.substitutes[0].name)
        .closest('li')
    ).toHaveClass('opacity-45');
  });

  it('같은 항목을 다시 누르면 선택이 풀린다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');
    await clickEntry('맨유가 골을 넣습니다.');

    expect(focused()).toHaveLength(0);
    expect(screen.getByText(EMPTY_HINT)).toBeInTheDocument();
  });

  it('선택 해제 버튼으로 선택을 푼다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');
    await userEvent.click(screen.getByRole('button', { name: '선택 해제' }));

    expect(focused()).toHaveLength(0);
    expect(dimmed()).toHaveLength(0);
  });

  it('다른 항목을 누르면 선택이 옮겨 간다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');
    await clickEntry('상대 선수가 경고를 받습니다.');

    expect(focused()).toHaveLength(1);
    expect(
      screen.getByText(OPPONENT_LINEUP_FIXTURE.onPitch[3].name).closest('li')
    ).toHaveClass('z-10');
  });

  it('타임라인 아이콘을 눌러도 같은 항목이 선택된다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await userEvent.click(screen.getByRole('button', { name: "58' 골" }));

    expect(focused()).toHaveLength(2);
    expect(
      within(screen.getByRole('region', { name: '문자중계' })).getByRole(
        'button',
        { pressed: true }
      )
    ).toHaveTextContent('맨유가 골을 넣습니다.');
  });

  it('팀 필터를 걸면 상대 항목은 사라지고 중립 항목은 남는다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await userEvent.click(screen.getByRole('radio', { name: '맨유' }));

    const feed = within(screen.getByRole('region', { name: '문자중계' }));
    expect(feed.queryByText('상대 선수가 경고를 받습니다.')).toBeNull();
    expect(feed.getByText('전반 종료.')).toBeInTheDocument();
    expect(feed.getByText('맨유가 골을 넣습니다.')).toBeInTheDocument();
  });

  it('필터는 타임라인 아이콘에도 적용된다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await userEvent.click(screen.getByRole('radio', { name: '첼시' }));

    expect(screen.queryByRole('button', { name: "58' 골" })).toBeNull();
    expect(screen.getByRole('button', { name: "40' 경고" })).toBeInTheDocument();
  });

  it('필터에 가려져도 선택은 유지돼 피치 강조가 남는다', async () => {
    render(<LiveBoard match={LIVE_MATCH_FIXTURE} />);

    await clickEntry('맨유가 골을 넣습니다.');
    await userEvent.click(screen.getByRole('radio', { name: '첼시' }));

    expect(focused()).toHaveLength(2);
    expect(
      screen
        .getByRole('button', { name: '선택 해제' })
        .parentElement
    ).toHaveTextContent('맨유가 골을 넣습니다.');
  });

  it('맨유가 원정이면 필터와 후보 명단이 홈 팀부터 나온다', () => {
    render(<LiveBoard match={AWAY_UNITED_MATCH_FIXTURE} />);

    expect(
      within(screen.getByRole('radiogroup', { name: '중계 필터' }))
        .getAllByRole('radio')
        .map((radio) => radio.textContent)
    ).toEqual(['전체', '첼시', '맨유']);
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
    ).toEqual(['첼시 후보', '맨유 후보', '문자중계']);
  });

  it('라인업이 없으면 피치·후보 대신 발표 전 안내를 보여주고 중계는 남긴다', () => {
    render(<LiveBoard match={UPCOMING_MATCH_FIXTURE} />);

    expect(
      screen.getByText('라인업이 아직 발표되지 않았습니다.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '맨유 후보' })).toBeNull();
    expect(screen.getByRole('region', { name: '문자중계' })).toBeInTheDocument();
  });

  it('종료된 경기는 타임라인 진행 막대를 끝까지 채운다', () => {
    const { container } = render(<LiveBoard match={FINISHED_MATCH_FIXTURE} />);

    expect(container.querySelector('[style*="width: 100%"]')).not.toBeNull();
  });
});
