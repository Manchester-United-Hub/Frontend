import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LiveMatchView } from '@pages/live/ui/LiveMatchView/LiveMatchView';
import {
  AWAY_UNITED_MATCH_FIXTURE,
  LIVE_MATCH_FIXTURE,
} from '@test/fixtures/liveMatch';

afterEach(cleanup);

describe('LiveMatchView', () => {
  it('경기 중이면 <main> 안에 스코어보드를 렌더한다', () => {
    const { container } = render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    expect(container.querySelector('main')).not.toBeNull();
    expect(
      screen.getByRole('region', { name: '스코어보드' })
    ).toBeInTheDocument();
  });

  it('경기 중이면 가로 피치에 두 팀 선발 22명을 렌더한다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    const pitch = screen.getByRole('region', { name: '라인업' });
    expect(within(pitch).getAllByRole('listitem')).toHaveLength(22);
  });

  it('경기 중이면 팀별 후보 명단을 홈 팀부터, 그 뒤에 문자중계를 렌더한다', () => {
    render(<LiveMatchView match={AWAY_UNITED_MATCH_FIXTURE} connection="open" />);
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(['첼시 후보', '맨유 후보', '문자중계']);
  });

  it('경기 중이면 중계 항목을 눌러 선수를 강조할 수 있는 문자중계를 렌더한다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    const feed = screen.getByRole('region', { name: '문자중계' });
    expect(within(feed).getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('경기 중 화면에는 숨김 h1이 하나 있다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('라이브 경기');
    expect(headings[0]).toHaveClass('sr-only');
  });

  it('경기 중이면 비경기 안내를 렌더하지 않는다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    expect(screen.queryByText('경기중에만 오픈됩니다.')).toBeNull();
  });

  it('재연결 중이면 안내 띠를 보여주고 화면은 유지한다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="reconnecting" />);
    expect(screen.getByRole('status')).toHaveTextContent('다시 연결하는 중');
    expect(
      screen.getByRole('region', { name: '스코어보드' })
    ).toBeInTheDocument();
  });

  it('연결이 정상이면 안내 띠가 없다', () => {
    render(<LiveMatchView match={LIVE_MATCH_FIXTURE} connection="open" />);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
