import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LivePage } from '@pages/live';
import { useLiveMatchStream } from '@features/liveMatch';
import {
  STREAM_EVENTS_FIXTURE,
  STREAM_INFO_FIXTURE,
  STREAM_LINEUP_FIXTURE,
} from '@test/fixtures/liveStream';

vi.mock('@features/liveMatch', () => ({
  useLiveMatchStream: vi.fn(),
}));

const STREAM_DATA = {
  info: STREAM_INFO_FIXTURE,
  events: STREAM_EVENTS_FIXTURE,
  lineup: STREAM_LINEUP_FIXTURE,
};

const mockStream = (
  value: Partial<ReturnType<typeof useLiveMatchStream>>
) =>
  vi.mocked(useLiveMatchStream).mockReturnValue({
    connection: 'connecting',
    hasOpened: false,
    data: null,
    ...value,
  });

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('LivePage', () => {
  it('데이터가 아직 없고 연결 중이면 로딩 화면을 보여준다', () => {
    mockStream({});
    render(<LivePage />);
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
  });

  it('한 번도 열리지 못한 채 닫히면(204) 경기 없음 안내를 보여준다', () => {
    mockStream({ connection: 'closed', hasOpened: false });
    render(<LivePage />);
    expect(screen.getByText('경기중에만 오픈됩니다.')).toBeInTheDocument();
  });

  it('데이터 없이 재연결만 반복되면 오류 화면과 새로고침 버튼을 보여준다', () => {
    mockStream({ connection: 'reconnecting' });
    render(<LivePage />);
    expect(
      screen.getByText('실시간 중계에 연결하지 못했습니다.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '새로고침' })).toBeInTheDocument();
  });

  it('열린 뒤 닫히고 데이터도 없으면 오류 화면을 보여준다', () => {
    mockStream({ connection: 'closed', hasOpened: true });
    render(<LivePage />);
    expect(
      screen.getByText('실시간 중계에 연결하지 못했습니다.')
    ).toBeInTheDocument();
  });

  it('데이터가 있으면 변환한 경기 화면을 보여준다', () => {
    mockStream({ connection: 'open', hasOpened: true, data: STREAM_DATA });
    render(<LivePage />);
    const scoreboard = screen.getByRole('region', { name: '스코어보드' });
    expect(within(scoreboard).getByText('Manchester United')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '라인업' })).toBeInTheDocument();
  });

  it('데이터가 있는 채로 재연결 중이면 화면을 유지하고 안내 띠를 띄운다', () => {
    mockStream({
      connection: 'reconnecting',
      hasOpened: true,
      data: STREAM_DATA,
    });
    render(<LivePage />);
    expect(screen.getByRole('status')).toHaveTextContent('다시 연결하는 중');
    expect(
      screen.getByRole('region', { name: '스코어보드' })
    ).toBeInTheDocument();
  });

  it('라인업이 없으면 피치 대신 발표 전 안내를 보여준다', () => {
    mockStream({
      connection: 'open',
      hasOpened: true,
      data: {
        ...STREAM_DATA,
        lineup: { ...STREAM_LINEUP_FIXTURE, lineupStatus: 'NOT_AVAILABLE' },
      },
    });
    render(<LivePage />);
    expect(
      screen.getByText('라인업이 아직 발표되지 않았습니다.')
    ).toBeInTheDocument();
  });
});
