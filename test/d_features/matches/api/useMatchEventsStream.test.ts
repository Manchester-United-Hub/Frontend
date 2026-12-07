import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

import { useMatchEventsStream } from '@features/matches/api';

class FakeEventSource extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  static instances: FakeEventSource[] = [];

  readonly url: string;
  readyState = FakeEventSource.CONNECTING;
  close = vi.fn(() => {
    this.readyState = FakeEventSource.CLOSED;
  });

  constructor(url: string) {
    super();
    this.url = url;
    FakeEventSource.instances.push(this);
  }

  emit(type: string, readyState: number) {
    this.readyState = readyState;
    this.dispatchEvent(new Event(type));
  }
}

const getLatestEventSource = () => FakeEventSource.instances[FakeEventSource.instances.length - 1];

describe('useMatchEventsStream', () => {
  beforeEach(() => {
    FakeEventSource.instances = [];
    vi.stubGlobal('EventSource', FakeEventSource);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('matchId가 null이면 연결하지 않고 idle이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(null));

    expect(FakeEventSource.instances).toHaveLength(0);
    expect(result.current.status).toBe('idle');
  });

  it('matchId가 있으면 SSE 경로로 연결하고 connecting이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(1557450));

    expect(FakeEventSource.instances).toHaveLength(1);
    expect(getLatestEventSource().url).toBe('/api/matches/1557450/events/stream');
    expect(result.current.status).toBe('connecting');
  });

  it('open 이벤트를 받으면 open이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(1557450));

    act(() => {
      getLatestEventSource().emit('open', FakeEventSource.OPEN);
    });

    expect(result.current.status).toBe('open');
  });

  it('connect 이벤트를 받으면 open이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(1557450));

    act(() => {
      getLatestEventSource().emit('connect', FakeEventSource.OPEN);
    });

    expect(result.current.status).toBe('open');
  });

  it('오류 후 브라우저가 재연결 중이면 connecting이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(1557450));

    act(() => {
      getLatestEventSource().emit('open', FakeEventSource.OPEN);
    });
    act(() => {
      getLatestEventSource().emit('error', FakeEventSource.CONNECTING);
    });

    expect(result.current.status).toBe('connecting');
  });

  it('오류 후 연결이 끝나면(종료된 경기 204 등) closed이다', () => {
    const { result } = renderHook(() => useMatchEventsStream(1557450));

    act(() => {
      getLatestEventSource().emit('error', FakeEventSource.CLOSED);
    });

    expect(result.current.status).toBe('closed');
  });

  it('언마운트하면 연결을 닫는다', () => {
    const { unmount } = renderHook(() => useMatchEventsStream(1557450));
    const eventSource = getLatestEventSource();

    unmount();

    expect(eventSource.close).toHaveBeenCalledTimes(1);
  });

  it('matchId가 바뀌면 이전 연결을 닫고 새 경기로 다시 연결한다', () => {
    const { result, rerender } = renderHook(
      ({ matchId }: { matchId: number | null }) => useMatchEventsStream(matchId),
      { initialProps: { matchId: 1557450 as number | null } },
    );
    const previousEventSource = getLatestEventSource();
    act(() => {
      previousEventSource.emit('open', FakeEventSource.OPEN);
    });

    rerender({ matchId: 1557473 });

    expect(previousEventSource.close).toHaveBeenCalledTimes(1);
    expect(FakeEventSource.instances).toHaveLength(2);
    expect(getLatestEventSource().url).toBe('/api/matches/1557473/events/stream');
    expect(result.current.status).toBe('connecting');
  });

  it('matchId가 null로 바뀌면 연결을 닫고 idle이다', () => {
    const { result, rerender } = renderHook(
      ({ matchId }: { matchId: number | null }) => useMatchEventsStream(matchId),
      { initialProps: { matchId: 1557450 as number | null } },
    );
    const eventSource = getLatestEventSource();

    rerender({ matchId: null });

    expect(eventSource.close).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('idle');
  });
});
