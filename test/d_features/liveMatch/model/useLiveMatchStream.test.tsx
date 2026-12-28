import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';

import { useLiveMatchStream } from '@features/liveMatch/model/useLiveMatchStream';
import {
  STREAM_EVENTS_FIXTURE,
  STREAM_INFO_FIXTURE,
  STREAM_LINEUP_FIXTURE,
} from '@test/fixtures/liveStream';

class FakeEventSource {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  static instances: FakeEventSource[] = [];

  readyState = FakeEventSource.CONNECTING;
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  close = vi.fn(() => {
    this.readyState = FakeEventSource.CLOSED;
  });
  private readonly listeners = new Map<string, Array<(event: MessageEvent) => void>>();

  constructor(readonly url: string) {
    FakeEventSource.instances.push(this);
  }

  addEventListener(name: string, listener: (event: MessageEvent) => void) {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }

  emit(name: string, data: unknown) {
    this.listeners
      .get(name)
      ?.forEach((listener) =>
        listener({ data: typeof data === 'string' ? data : JSON.stringify(data) } as MessageEvent)
      );
  }
}

const source = () => FakeEventSource.instances[0];

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal('EventSource', FakeEventSource);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useLiveMatchStream', () => {
  it('백엔드 스트림 경로로 직접 연결하고 처음엔 connecting이다', () => {
    const { result } = renderHook(() => useLiveMatchStream());

    expect(source().url).toBe('/api/matches/live/events/stream');
    expect(result.current).toEqual({
      connection: 'connecting',
      hasOpened: false,
      data: null,
    });
  });

  it('언마운트하면 연결을 닫는다', () => {
    const { unmount } = renderHook(() => useLiveMatchStream());
    unmount();
    expect(source().close).toHaveBeenCalledTimes(1);
  });

  it('onopen이 불리면 open 상태가 된다', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => source().onopen?.());
    expect(result.current).toMatchObject({ connection: 'open', hasOpened: true });
  });

  it('connect 이벤트도 연결 성공으로 본다(data는 JSON이 아니다)', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => source().emit('connect', 'connected'));
    expect(result.current.connection).toBe('open');
  });

  it('세 이벤트를 받으면 현재 경기 데이터를 만든다', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => {
      source().emit('match-info', STREAM_INFO_FIXTURE);
      source().emit('match-events', STREAM_EVENTS_FIXTURE);
      source().emit('match-lineup', STREAM_LINEUP_FIXTURE);
    });
    expect(result.current.data).toEqual({
      info: STREAM_INFO_FIXTURE,
      events: STREAM_EVENTS_FIXTURE,
      lineup: STREAM_LINEUP_FIXTURE,
    });
  });

  it('JSON이 아니거나 스키마가 다른 메시지는 무시하고 이전 상태를 유지한다', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => source().emit('match-info', STREAM_INFO_FIXTURE));
    act(() => {
      source().emit('match-info', 'not json');
      source().emit('match-info', { matchId: 'broken' });
    });
    expect(result.current.data?.info).toEqual(STREAM_INFO_FIXTURE);
  });

  it('열린 뒤 브라우저가 재연결하는 중이면 reconnecting이고 데이터는 유지한다', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => {
      source().onopen?.();
      source().emit('match-info', STREAM_INFO_FIXTURE);
    });
    act(() => {
      source().readyState = FakeEventSource.CONNECTING;
      source().onerror?.();
    });
    expect(result.current.connection).toBe('reconnecting');
    expect(result.current.data?.info).toEqual(STREAM_INFO_FIXTURE);
  });

  it('한 번도 열리지 못하고 CLOSED가 되면 closed + hasOpened false(경기 없음)다', () => {
    const { result } = renderHook(() => useLiveMatchStream());
    act(() => {
      source().readyState = FakeEventSource.CLOSED;
      source().onerror?.();
    });
    expect(result.current).toMatchObject({
      connection: 'closed',
      hasOpened: false,
      data: null,
    });
  });
});
