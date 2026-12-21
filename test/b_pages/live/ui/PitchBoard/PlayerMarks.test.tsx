import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { PlayerMarks } from '@pages/live/ui/PitchBoard/PlayerMarks';

afterEach(cleanup);

describe('PlayerMarks', () => {
  it('표시할 마크가 없으면 아무것도 렌더하지 않는다', () => {
    const { container } = render(<PlayerMarks marks={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('교체 아웃만 있으면 피치 위 마크는 없다', () => {
    const { container } = render(
      <PlayerMarks marks={[{ type: 'subOut', minute: "60'" }]} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('골 1개는 숫자 없이 스크린리더용 문구만 보여준다', () => {
    const { container } = render(
      <PlayerMarks marks={[{ type: 'goal', minute: "23'" }]} />
    );
    expect(screen.getByText("골 23'")).toHaveClass('sr-only');
    expect(container.querySelector('span[aria-hidden="true"]')).toBeNull();
  });

  it('골이 2개 이상이면 개수를 숫자로 보여주고 분을 모두 읽어 준다', () => {
    render(
      <PlayerMarks
        marks={[
          { type: 'goal', minute: "23'" },
          { type: 'goal', minute: "58'" },
        ]}
      />
    );
    expect(screen.getByText('2')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText("골 23', 58'")).toBeInTheDocument();
  });

  it('경고는 노란 카드 칩, 퇴장은 빨간 카드 칩이다', () => {
    render(
      <PlayerMarks
        marks={[
          { type: 'yellowCard', minute: "34'" },
          { type: 'redCard', minute: "80'" },
        ]}
      />
    );
    expect(screen.getByText("경고 34'").parentElement).toHaveClass(
      'bg-card-yellow'
    );
    expect(screen.getByText("퇴장 80'").parentElement).toHaveClass(
      'bg-united-red'
    );
  });

  it('교체 투입 마크를 렌더한다', () => {
    render(<PlayerMarks marks={[{ type: 'subIn', minute: "60'" }]} />);
    expect(screen.getByText("교체 투입 60'")).toBeInTheDocument();
  });
});
