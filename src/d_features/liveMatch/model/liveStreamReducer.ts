import type {
  LiveStreamAction,
  LiveStreamBuffer,
  LiveStreamData,
  LiveStreamState,
} from './types';

const INITIAL_LIVE_STREAM_STATE: LiveStreamState = {
  connection: 'connecting',
  hasOpened: false,
  currentMatchId: null,
  buffers: {},
};

const keepBuffers = (
  buffers: LiveStreamState['buffers'],
  matchIds: Array<number | null>
): LiveStreamState['buffers'] =>
  Object.fromEntries(
    matchIds
      .filter((matchId): matchId is number => matchId !== null)
      .map((matchId) => [matchId, buffers[matchId] ?? {}])
  );

const patchBuffer = (
  state: LiveStreamState,
  matchId: number,
  patch: LiveStreamBuffer,
  currentMatchId: number | null
): LiveStreamState => {
  const buffers = keepBuffers(state.buffers, [currentMatchId, matchId]);
  return {
    ...state,
    currentMatchId,
    buffers: { ...buffers, [matchId]: { ...buffers[matchId], ...patch } },
  };
};

const liveStreamReducer = (
  state: LiveStreamState,
  action: LiveStreamAction
): LiveStreamState => {
  switch (action.type) {
    case 'open':
      return { ...state, connection: 'open', hasOpened: true };
    case 'reconnecting':
      return { ...state, connection: 'reconnecting' };
    case 'closed':
      return { ...state, connection: 'closed' };
    case 'info':
      return patchBuffer(
        state,
        action.payload.matchId,
        { info: action.payload },
        action.payload.matchId
      );
    case 'events':
      return patchBuffer(
        state,
        action.payload.matchId,
        { events: action.payload },
        state.currentMatchId
      );
    case 'lineup':
      return patchBuffer(
        state,
        action.payload.matchId,
        { lineup: action.payload },
        state.currentMatchId
      );
  }
};

const selectLiveStreamData = (state: LiveStreamState): LiveStreamData | null => {
  if (state.currentMatchId === null) return null;
  const buffer = state.buffers[state.currentMatchId];
  if (!buffer?.info) return null;
  return {
    info: buffer.info,
    events: buffer.events ?? null,
    lineup: buffer.lineup ?? null,
  };
};

export { INITIAL_LIVE_STREAM_STATE, liveStreamReducer, selectLiveStreamData };
