'use client';

import { useMemo } from 'react';

import { useLiveMatchStream } from '@features/liveMatch';

import { toLiveMatch } from './model';
import {
  ClosedView,
  LiveErrorView,
  LiveLoadingView,
  LiveMatchView,
} from './ui';

function LivePage() {
  const { connection, hasOpened, data } = useLiveMatchStream();
  const match = useMemo(() => (data ? toLiveMatch(data) : null), [data]);

  if (match) {
    return <LiveMatchView match={match} connection={connection} />;
  }
  if (connection === 'closed' && !hasOpened) {
    return <ClosedView />;
  }
  if (connection === 'reconnecting' || connection === 'closed') {
    return <LiveErrorView />;
  }
  return <LiveLoadingView />;
}

export { LivePage };
