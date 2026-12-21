import { NextResponse } from 'next/server';

import { LIVE_STREAM_UNAVAILABLE, toBffResponse } from '@shared/model';
import { openLiveMatchStream } from '@entities/matches/api/server';

export const dynamic = 'force-dynamic';

const HTTP_NO_CONTENT = 204;
const HTTP_BAD_GATEWAY = 502;
const UPSTREAM_FAILURE_MESSAGE = '실시간 중계 서버에 연결하지 못했습니다.';

const STREAM_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

const toUpstreamErrorBody = async (response: Response) => {
  const data = await response.json().catch(() => ({
    code: LIVE_STREAM_UNAVAILABLE,
    message: UPSTREAM_FAILURE_MESSAGE,
  }));
  return toBffResponse({ isSuccess: false, status: response.status, data });
};

export async function GET() {
  let upstream: Response;
  try {
    upstream = await openLiveMatchStream();
  } catch {
    return NextResponse.json(
      toBffResponse({
        isSuccess: false,
        status: HTTP_BAD_GATEWAY,
        data: {
          code: LIVE_STREAM_UNAVAILABLE,
          message: UPSTREAM_FAILURE_MESSAGE,
        },
      }),
      { status: HTTP_BAD_GATEWAY }
    );
  }

  if (upstream.status === HTTP_NO_CONTENT) {
    return new Response(null, { status: HTTP_NO_CONTENT });
  }
  if (!upstream.ok || !upstream.body) {
    return NextResponse.json(await toUpstreamErrorBody(upstream), {
      status: upstream.ok ? HTTP_BAD_GATEWAY : upstream.status,
    });
  }

  return new Response(upstream.body, { status: 200, headers: STREAM_HEADERS });
}
