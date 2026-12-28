import { beforeEach, describe, expect, it, vi } from 'vitest';

import { openLiveMatchStream } from '@entities/matches/api/server';

vi.mock('@entities/matches/api/server', () => ({
  openLiveMatchStream: vi.fn(),
}));

const loadRoute = () => import('@app/bff/v1/match/live/stream/route');

describe('GET /bff/v1/match/live/stream', () => {
  beforeEach(() => vi.clearAllMocks());

  it('업스트림 본문 스트림을 그대로 SSE 헤더와 함께 전달한다', async () => {
    const body = 'event: connect\ndata: connected\n\n';
    vi.mocked(openLiveMatchStream).mockResolvedValue(
      new Response(body, { status: 200 })
    );

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/event-stream');
    expect(response.headers.get('Cache-Control')).toBe('no-cache, no-transform');
    expect(response.headers.get('X-Accel-Buffering')).toBe('no');
    expect(await response.text()).toBe(body);
  });

  it('업스트림이 204면 본문 없이 204를 돌려준다', async () => {
    vi.mocked(openLiveMatchStream).mockResolvedValue(
      new Response(null, { status: 204 })
    );

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
  });

  it('업스트림 오류는 같은 상태코드와 BFF 에러 본문으로 감싼다', async () => {
    vi.mocked(openLiveMatchStream).mockResolvedValue(
      Response.json(
        { code: 'INTERNAL_SERVER_ERROR', message: '서버 내부 오류입니다.' },
        { status: 500 }
      )
    );

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      success: false,
      data: null,
      error: { code: 'INTERNAL_SERVER_ERROR', message: '서버 내부 오류입니다.' },
    });
  });

  it('업스트림 오류 본문이 JSON이 아니어도 LIVE_STREAM_UNAVAILABLE로 응답한다', async () => {
    vi.mocked(openLiveMatchStream).mockResolvedValue(
      new Response('Bad Gateway', { status: 503 })
    );

    const { GET } = await loadRoute();
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.error.code).toBe('LIVE_STREAM_UNAVAILABLE');
  });

  it('업스트림 호출이 예외를 던지면 502를 돌려준다', async () => {
    vi.mocked(openLiveMatchStream).mockRejectedValue(new Error('timeout'));

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe('LIVE_STREAM_UNAVAILABLE');
  });
});
