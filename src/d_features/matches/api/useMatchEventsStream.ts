import { useEffect, useState } from 'react';

import { API_PATH } from '@shared/api';

type MatchEventsStreamStatus = 'idle' | 'connecting' | 'open' | 'closed';

type MatchEventsStreamState = {
  matchId: number | null;
  status: MatchEventsStreamStatus;
};

const MATCH_EVENTS_STREAM_CONNECT_EVENT = 'connect';

const INITIAL_STREAM_STATE: MatchEventsStreamState = { matchId: null, status: 'idle' };

const toStatusOnError = (readyState: number): MatchEventsStreamStatus =>
  readyState === EventSource.CLOSED ? 'closed' : 'connecting';

const selectStreamStatus = (
  matchId: number | null,
  streamState: MatchEventsStreamState,
): MatchEventsStreamStatus => {
  if (matchId === null) return 'idle';
  if (streamState.matchId !== matchId) return 'connecting';
  return streamState.status;
};

const useMatchEventsStream = (matchId: number | null) => {
  const [streamState, setStreamState] = useState<MatchEventsStreamState>(INITIAL_STREAM_STATE);

  useEffect(() => {
    if (matchId === null) return;

    const eventSource = new EventSource(API_PATH.matchEventsStream(matchId));

    const handleOpen = () => {
      setStreamState({ matchId, status: 'open' });
    };
    const handleError = () => {
      setStreamState({ matchId, status: toStatusOnError(eventSource.readyState) });
    };

    eventSource.addEventListener('open', handleOpen);
    eventSource.addEventListener(MATCH_EVENTS_STREAM_CONNECT_EVENT, handleOpen);
    eventSource.addEventListener('error', handleError);

    return () => {
      eventSource.close();
    };
  }, [matchId]);

  return { status: selectStreamStatus(matchId, streamState) };
};

export { useMatchEventsStream };
