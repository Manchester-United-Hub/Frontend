import { describe, expect, it } from 'vitest';

import {
  INITIAL_LIVE_STREAM_STATE,
  liveStreamReducer,
  selectLiveStreamData,
} from '@features/liveMatch/model/liveStreamReducer';
import type { LiveStreamAction } from '@features/liveMatch/model/types';
import {
  STREAM_EVENTS_FIXTURE,
  STREAM_INFO_FIXTURE,
  STREAM_LINEUP_FIXTURE,
} from '@test/fixtures/liveStream';

const OTHER_MATCH_ID = 999;

const reduce = (actions: LiveStreamAction[]) =>
  actions.reduce(liveStreamReducer, INITIAL_LIVE_STREAM_STATE);

const info: LiveStreamAction = { type: 'info', payload: STREAM_INFO_FIXTURE };
const events: LiveStreamAction = {
  type: 'events',
  payload: STREAM_EVENTS_FIXTURE,
};
const lineup: LiveStreamAction = {
  type: 'lineup',
  payload: STREAM_LINEUP_FIXTURE,
};
const otherInfo: LiveStreamAction = {
  type: 'info',
  payload: { ...STREAM_INFO_FIXTURE, matchId: OTHER_MATCH_ID },
};
const otherEvents: LiveStreamAction = {
  type: 'events',
  payload: { matchId: OTHER_MATCH_ID, events: [] },
};

describe('liveStreamReducer', () => {
  it('연결 상태 전이: connecting → open → reconnecting → closed', () => {
    expect(INITIAL_LIVE_STREAM_STATE.connection).toBe('connecting');
    expect(reduce([{ type: 'open' }])).toMatchObject({
      connection: 'open',
      hasOpened: true,
    });
    expect(reduce([{ type: 'open' }, { type: 'reconnecting' }])).toMatchObject({
      connection: 'reconnecting',
      hasOpened: true,
    });
    expect(reduce([{ type: 'closed' }])).toMatchObject({
      connection: 'closed',
      hasOpened: false,
    });
  });

  it('info 전에는 데이터가 없다', () => {
    expect(selectLiveStreamData(reduce([events, lineup]))).toBeNull();
  });

  it('info·events·lineup을 모아 현재 경기 데이터로 돌려준다', () => {
    expect(selectLiveStreamData(reduce([info, events, lineup]))).toEqual({
      info: STREAM_INFO_FIXTURE,
      events: STREAM_EVENTS_FIXTURE,
      lineup: STREAM_LINEUP_FIXTURE,
    });
  });

  it('events·lineup이 info보다 먼저 와도 같은 결과다', () => {
    expect(selectLiveStreamData(reduce([events, lineup, info]))).toEqual(
      selectLiveStreamData(reduce([info, events, lineup]))
    );
  });

  it('events·lineup이 아직 없으면 null로 둔다', () => {
    expect(selectLiveStreamData(reduce([info]))).toEqual({
      info: STREAM_INFO_FIXTURE,
      events: null,
      lineup: null,
    });
  });

  it('같은 종류의 메시지는 통째로 교체한다', () => {
    const next = { matchId: STREAM_INFO_FIXTURE.matchId, events: [] };
    const state = reduce([info, events, { type: 'events', payload: next }]);
    expect(selectLiveStreamData(state)?.events).toEqual(next);
  });

  it('다른 경기의 events는 현재 경기 화면에 섞이지 않는다', () => {
    const data = selectLiveStreamData(reduce([info, events, otherEvents]));
    expect(data?.events).toEqual(STREAM_EVENTS_FIXTURE);
  });

  it('경기가 바뀌면 이전 경기 데이터를 버린다', () => {
    const state = reduce([info, events, lineup, otherInfo]);
    expect(state.currentMatchId).toBe(OTHER_MATCH_ID);
    expect(Object.keys(state.buffers)).toEqual([String(OTHER_MATCH_ID)]);
    expect(selectLiveStreamData(state)).toEqual({
      info: { ...STREAM_INFO_FIXTURE, matchId: OTHER_MATCH_ID },
      events: null,
      lineup: null,
    });
  });

  it('새 경기의 events가 info보다 먼저 와도 새 경기에서 쓴다', () => {
    const state = reduce([info, events, otherEvents, otherInfo]);
    expect(selectLiveStreamData(state)?.events).toEqual({
      matchId: OTHER_MATCH_ID,
      events: [],
    });
  });

  it('연결 상태가 바뀌어도 받은 데이터는 유지한다', () => {
    const state = reduce([
      info,
      events,
      { type: 'reconnecting' },
      { type: 'closed' },
    ]);
    expect(selectLiveStreamData(state)?.events).toEqual(STREAM_EVENTS_FIXTURE);
  });
});
