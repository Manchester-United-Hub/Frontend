import { beforeEach, describe, expect, it, vi } from 'vitest';

import { openLiveMatchStream } from '@entities/matches/api/server/liveMatchStream';
import { serverFetcher } from '@shared/api';

vi.mock('@shared/api', () => ({
  API_PATH: { liveMatchStream: () => '/api/matches/live/events/stream' },
  serverFetcher: { get: vi.fn() },
}));

describe('openLiveMatchStream', () => {
  beforeEach(() => vi.clearAllMocks());

  it('백엔드 스트림 경로를 SSE Accept 헤더와 캐시 없이 호출한다', async () => {
    const response = new Response(null, { status: 204 });
    vi.mocked(serverFetcher.get).mockResolvedValue(response);

    await expect(openLiveMatchStream()).resolves.toBe(response);
    expect(serverFetcher.get).toHaveBeenCalledWith(
      '/api/matches/live/events/stream',
      undefined,
      { headers: { Accept: 'text/event-stream' }, cache: 'no-store' }
    );
  });
});
