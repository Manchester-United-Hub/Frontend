import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LivePage } from '@pages/live';
import {
  AWAY_UNITED_MATCH_FIXTURE,
  CLOSED_MATCH_FIXTURE,
  LIVE_MATCH_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

describe('LivePage', () => {
  it('경기 중이면 <main> 안에 스코어보드를 렌더한다', () => {
    const { container } = render(<LivePage match={LIVE_MATCH_FIXTURE} />);
    expect(container.querySelector('main')).not.toBeNull();
    expect(
      screen.getByRole('region', { name: '스코어보드' })
    ).toBeInTheDocument();
  });

  it('경기 중이면 가로 피치에 두 팀 선발 22명을 렌더한다', () => {
    render(<LivePage match={LIVE_MATCH_FIXTURE} />);
    const pitch = screen.getByRole('region', { name: '라인업' });
    expect(within(pitch).getAllByRole('listitem')).toHaveLength(22);
  });

  it('경기 중이면 팀별 후보 명단을 홈 팀부터, 그 뒤에 문자중계를 렌더한다', () => {
    render(<LivePage match={AWAY_UNITED_MATCH_FIXTURE} />);
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(['첼시 후보', '맨유 후보', '문자중계']);
  });

  it('경기 중이면 중계 항목을 눌러 선수를 강조할 수 있는 문자중계를 렌더한다', () => {
    render(<LivePage match={LIVE_MATCH_FIXTURE} />);
    const feed = screen.getByRole('region', { name: '문자중계' });
    expect(within(feed).getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('경기 중 화면에는 숨김 h1이 하나 있다', () => {
    render(<LivePage match={LIVE_MATCH_FIXTURE} />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('라이브 경기');
    expect(headings[0]).toHaveClass('sr-only');
  });

  it('경기 중이면 비경기 안내를 렌더하지 않는다', () => {
    render(<LivePage match={LIVE_MATCH_FIXTURE} />);
    expect(screen.queryByText('경기중에만 오픈됩니다.')).toBeNull();
  });

  it('비경기면 안내 화면만 렌더하고 스코어보드는 없다', () => {
    const { container } = render(<LivePage match={CLOSED_MATCH_FIXTURE} />);
    expect(screen.getByText('경기중에만 오픈됩니다.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: '스코어보드' })).toBeNull();
    expect(screen.queryByRole('region', { name: '라인업' })).toBeNull();
    expect(screen.queryByRole('region', { name: '문자중계' })).toBeNull();
    expect(container.querySelectorAll('main')).toHaveLength(1);
  });
});
