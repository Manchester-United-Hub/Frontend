import { API_PATH, serverFetcher } from '@shared/api';

const SSE_ACCEPT_HEADER = 'text/event-stream';

const openLiveMatchStream = (): Promise<Response> =>
  serverFetcher.get(API_PATH.liveMatchStream(), undefined, {
    headers: { Accept: SSE_ACCEPT_HEADER },
    cache: 'no-store',
  });

export { openLiveMatchStream };
