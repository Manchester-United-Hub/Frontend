'use client';

import { useEffect, useMemo, useReducer } from 'react';

import { BFF_PATH } from '@shared/api';
import {
  LiveStreamEventsDTOSchema,
  LiveStreamInfoDTOSchema,
  LiveStreamLineupDTOSchema,
} from '@entities/matches/model';

import { LIVE_STREAM_EVENT } from './configs';
import {
  INITIAL_LIVE_STREAM_STATE,
  liveStreamReducer,
  selectLiveStreamData,
} from './liveStreamReducer';
import { parseLiveStreamMessage } from './parseLiveStreamMessage';
import type { LiveStreamAction } from './types';

const useLiveMatchStream = () => {
  const [state, dispatch] = useReducer(
    liveStreamReducer,
    INITIAL_LIVE_STREAM_STATE
  );

  useEffect(() => {
    const source = new EventSource(BFF_PATH.liveMatchStream());

    const handleOpen = () => dispatch({ type: 'open' });
    const handleError = () =>
      dispatch({
        type: source.readyState === EventSource.CLOSED ? 'closed' : 'reconnecting',
      });
    const listenTo = <T,>(
      eventName: string,
      schema: Parameters<typeof parseLiveStreamMessage<T>>[0],
      toAction: (payload: T) => LiveStreamAction
    ) =>
      source.addEventListener(eventName, (event) => {
        const payload = parseLiveStreamMessage(
          schema,
          (event as MessageEvent).data
        );
        if (payload) dispatch(toAction(payload));
      });

    source.addEventListener(LIVE_STREAM_EVENT.connect, handleOpen);
    listenTo(LIVE_STREAM_EVENT.info, LiveStreamInfoDTOSchema, (payload) => ({
      type: 'info',
      payload,
    }));
    listenTo(LIVE_STREAM_EVENT.events, LiveStreamEventsDTOSchema, (payload) => ({
      type: 'events',
      payload,
    }));
    listenTo(LIVE_STREAM_EVENT.lineup, LiveStreamLineupDTOSchema, (payload) => ({
      type: 'lineup',
      payload,
    }));
    source.onopen = handleOpen;
    source.onerror = handleError;

    return () => source.close();
  }, []);

  const data = useMemo(() => selectLiveStreamData(state), [state]);

  return { connection: state.connection, hasOpened: state.hasOpened, data };
};

export { useLiveMatchStream };
