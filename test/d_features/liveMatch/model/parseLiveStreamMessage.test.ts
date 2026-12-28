import { describe, expect, it } from 'vitest';

import { parseLiveStreamMessage } from '@features/liveMatch/model/parseLiveStreamMessage';
import {
  LiveStreamEventsDTOSchema,
  LiveStreamInfoDTOSchema,
} from '@entities/matches/model';
import {
  STREAM_EVENTS_FIXTURE,
  STREAM_INFO_FIXTURE,
} from '@test/fixtures/liveStream';

describe('parseLiveStreamMessage', () => {
  it('올바른 JSON이면 스키마를 통과한 값을 돌려준다', () => {
    expect(
      parseLiveStreamMessage(
        LiveStreamInfoDTOSchema,
        JSON.stringify(STREAM_INFO_FIXTURE)
      )
    ).toEqual(STREAM_INFO_FIXTURE);
  });

  it('null 가능한 필드가 빠져 있어도 통과한다', () => {
    const minimal = {
      matchId: 1,
      date: '2026-12-01T20:00:00',
      status: 'NS',
      homeTeam: { teamId: 33, name: 'A' },
      awayTeam: { teamId: 40, name: 'B' },
    };
    expect(
      parseLiveStreamMessage(LiveStreamInfoDTOSchema, JSON.stringify(minimal))
    ).not.toBeNull();
  });

  it('JSON이 아니면 null이다', () => {
    expect(parseLiveStreamMessage(LiveStreamInfoDTOSchema, 'connected')).toBeNull();
  });

  it('스키마와 다르면 null이다', () => {
    expect(
      parseLiveStreamMessage(LiveStreamEventsDTOSchema, '{"matchId":"x"}')
    ).toBeNull();
  });

  it('문자열이 아닌 data는 null이다', () => {
    expect(
      parseLiveStreamMessage(LiveStreamEventsDTOSchema, undefined)
    ).toBeNull();
  });

  it('이벤트 목록도 그대로 통과한다', () => {
    expect(
      parseLiveStreamMessage(
        LiveStreamEventsDTOSchema,
        JSON.stringify(STREAM_EVENTS_FIXTURE)
      )?.events
    ).toHaveLength(3);
  });
});
