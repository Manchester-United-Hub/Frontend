import type {
  LiveStreamEventsDTO,
  LiveStreamInfoDTO,
  LiveStreamLineupDTO,
} from '@entities/matches/model';

type LiveConnection = 'connecting' | 'open' | 'reconnecting' | 'closed';

interface LiveStreamBuffer {
  info?: LiveStreamInfoDTO;
  events?: LiveStreamEventsDTO;
  lineup?: LiveStreamLineupDTO;
}

interface LiveStreamState {
  connection: LiveConnection;
  hasOpened: boolean;
  currentMatchId: number | null;
  buffers: Record<number, LiveStreamBuffer>;
}

interface LiveStreamData {
  info: LiveStreamInfoDTO;
  events: LiveStreamEventsDTO | null;
  lineup: LiveStreamLineupDTO | null;
}

type LiveStreamAction =
  | { type: 'open' }
  | { type: 'reconnecting' }
  | { type: 'closed' }
  | { type: 'info'; payload: LiveStreamInfoDTO }
  | { type: 'events'; payload: LiveStreamEventsDTO }
  | { type: 'lineup'; payload: LiveStreamLineupDTO };

export type {
  LiveConnection,
  LiveStreamBuffer,
  LiveStreamState,
  LiveStreamData,
  LiveStreamAction,
};
