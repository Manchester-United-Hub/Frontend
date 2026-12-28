import type { LiveStatus } from './types';

interface LiveStatusMeta {
  status: LiveStatus;
  period: string;
}

const LIVE_STATUS_META: Record<string, LiveStatusMeta> = {
  NS: { status: 'upcoming', period: '경기 전' },
  TBD: { status: 'upcoming', period: '일정 미정' },
  PST: { status: 'upcoming', period: '연기' },
  CANC: { status: 'upcoming', period: '취소' },
  '1H': { status: 'live', period: '전반' },
  HT: { status: 'live', period: '하프타임' },
  '2H': { status: 'live', period: '후반' },
  ET: { status: 'live', period: '연장' },
  BT: { status: 'live', period: '연장 휴식' },
  P: { status: 'live', period: '승부차기' },
  SUSP: { status: 'live', period: '중단' },
  INT: { status: 'live', period: '중단' },
  LIVE: { status: 'live', period: '진행 중' },
  FT: { status: 'finished', period: '경기 종료' },
  AET: { status: 'finished', period: '연장 종료' },
  PEN: { status: 'finished', period: '승부차기 종료' },
};

const UNKNOWN_STATUS_META: LiveStatusMeta = {
  status: 'live',
  period: '',
};

const toLiveStatusMeta = (statusCode: string): LiveStatusMeta =>
  LIVE_STATUS_META[statusCode] ?? UNKNOWN_STATUS_META;

export { toLiveStatusMeta, type LiveStatusMeta };
