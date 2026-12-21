import { describe, expect, it } from 'vitest';

import { toCommentaryEntries } from '@pages/live/model/toCommentaryEntries';
import {
  OPPONENT_ID,
  STREAM_EVENTS_FIXTURE,
  UNITED_ID,
} from '@test/fixtures/liveStream';
import type { LiveStreamEventDTO } from '@entities/matches/model';

const SIDES = { [UNITED_ID]: 'united', [OPPONENT_ID]: 'opponent' } as const;

const buildEvent = (
  overrides: Partial<LiveStreamEventDTO>
): LiveStreamEventDTO => ({
  elapsedMinute: 10,
  extraMinute: null,
  teamId: UNITED_ID,
  teamName: 'Manchester United',
  playerId: 7,
  playerName: 'Player Seven',
  assistPlayerId: null,
  assistPlayerName: null,
  type: 'GOAL',
  detail: 'Normal Goal',
  comments: null,
  ...overrides,
});

const convertOne = (overrides: Partial<LiveStreamEventDTO>) =>
  toCommentaryEntries([buildEvent(overrides)], SIDES)[0];

describe('toCommentaryEntries', () => {
  it('최신 이벤트가 먼저 오도록 뒤집는다', () => {
    const entries = toCommentaryEntries(STREAM_EVENTS_FIXTURE.events, SIDES);
    expect(entries.map((entry) => entry.minute)).toEqual([
      "60'",
      "45+2'",
      "34'",
    ]);
  });

  it('입력이 섞여 있어도 분·추가 시간 순으로 정렬한다', () => {
    const entries = toCommentaryEntries(
      [
        buildEvent({ elapsedMinute: 45, extraMinute: 2, playerId: 1 }),
        buildEvent({ elapsedMinute: 45, extraMinute: null, playerId: 2 }),
        buildEvent({ elapsedMinute: 10, playerId: 3 }),
      ],
      SIDES
    );
    expect(entries.map((entry) => entry.minute)).toEqual([
      "45+2'",
      "45'",
      "10'",
    ]);
  });

  it('골은 득점자와 도움을 문장으로 만들고 두 선수를 playerIds에 담는다', () => {
    const goal = toCommentaryEntries(STREAM_EVENTS_FIXTURE.events, SIDES)[2];
    expect(goal).toMatchObject({
      kind: 'goal',
      side: 'united',
      text: 'Matheus Cunha (도움 Bruno Fernandes)',
      playerIds: [2, 3],
    });
  });

  it('페널티킥은 penalty, 자책골과 실축은 문구로 구분한다', () => {
    expect(convertOne({ detail: 'Penalty' }).kind).toBe('penalty');
    expect(convertOne({ detail: 'Own Goal' }).text).toBe('자책골 — Player Seven');
    expect(convertOne({ detail: 'Missed Penalty' })).toMatchObject({
      kind: 'penalty',
      text: '페널티킥 실축 — Player Seven',
    });
  });

  it('경고는 yellowCard, 퇴장과 두 번째 경고는 redCard다', () => {
    expect(convertOne({ type: 'CARD', detail: 'Yellow Card' })).toMatchObject({
      kind: 'yellowCard',
      text: 'Player Seven 경고',
    });
    expect(convertOne({ type: 'CARD', detail: 'Red Card' }).kind).toBe('redCard');
    expect(convertOne({ type: 'CARD', detail: 'Second Yellow card' }).kind).toBe(
      'redCard'
    );
  });

  it('교체는 나가는 선수와 들어오는 선수를 모두 담는다', () => {
    const sub = convertOne({
      type: 'SUBSTITUTION',
      playerId: 3,
      playerName: 'Out Player',
      assistPlayerId: 11,
      assistPlayerName: 'In Player',
    });
    expect(sub).toMatchObject({
      kind: 'sub',
      text: 'Out Player 아웃, In Player 투입',
      playerIds: [3, 11],
    });
  });

  it('VAR는 상세와 선수로 문장을 만든다', () => {
    expect(
      convertOne({ type: 'VAR', detail: 'Goal cancelled', playerName: 'Someone' })
    ).toMatchObject({ kind: 'var', text: 'Goal cancelled — Someone' });
  });

  it('comments가 있으면 문장 뒤에 덧붙인다', () => {
    expect(convertOne({ comments: 'Left foot' }).text).toBe(
      'Player Seven · Left foot'
    );
  });

  it('선수 정보가 비어 있어도 이름 자리를 채우고 playerIds는 비운다', () => {
    const entry = convertOne({ playerId: null, playerName: null });
    expect(entry.text).toBe('선수 미상');
    expect(entry.playerIds).toEqual([]);
  });

  it('팀 구분: 상대 팀, 알 수 없는 팀과 팀 없음은 neutral', () => {
    expect(convertOne({ teamId: OPPONENT_ID }).side).toBe('opponent');
    expect(convertOne({ teamId: 999 }).side).toBe('neutral');
    expect(convertOne({ teamId: null }).side).toBe('neutral');
  });

  it('모르는 이벤트 type은 건너뛴다', () => {
    expect(
      toCommentaryEntries([buildEvent({ type: 'SOMETHING' })], SIDES)
    ).toEqual([]);
  });

  it('id는 같은 이벤트면 목록을 다시 받아도 같고, 같은 분의 같은 이벤트는 서로 다르다', () => {
    const twin = [buildEvent({}), buildEvent({})];
    const first = toCommentaryEntries(twin, SIDES).map((entry) => entry.id);
    const again = toCommentaryEntries(twin, SIDES).map((entry) => entry.id);

    expect(first).toEqual(again);
    expect(new Set(first).size).toBe(2);
  });
});
