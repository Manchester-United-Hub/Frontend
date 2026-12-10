'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { useMatchEventsStream } from '@features/matches/api';
import { API_PATH } from '@shared/api';

const DEFAULT_MATCH_ID = 1557510;

const DEFAULT_SSE_EVENT_NAMES = 'connect';
const MAX_SSE_LOG_ENTRIES = 200;
const READY_STATE_LABELS = ['CONNECTING (0)', 'OPEN (1)', 'CLOSED (2)'];

interface SseLogEntry {
  id: number;
  time: string;
  kind: string;
  readyState: number;
  lastEventId?: string;
  data?: string;
}

type SseLogInput = Omit<SseLogEntry, 'id' | 'time'>;

const parseEventNames = (input: string) =>
  input
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name.length > 0 && name !== 'message');

const formatSseData = (data: string) => {
  try {
    return JSON.stringify(JSON.parse(data), null, 2);
  } catch {
    return data;
  }
};

const parseMatchId = (input: string) => {
  const parsedMatchId = Number(input.trim());
  return Number.isInteger(parsedMatchId) && parsedMatchId > 0 ? parsedMatchId : null;
};

function StreamHookSection() {
  const [inputValue, setInputValue] = useState(String(DEFAULT_MATCH_ID));
  const [matchId, setMatchId] = useState<number | null>(null);
  const { status } = useMatchEventsStream(matchId);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMatchId(parseMatchId(inputValue));
  };

  const handleDisconnect = () => {
    setMatchId(null);
  };

  return (
    <section className="space-y-4 rounded-lg border border-border p-4">
      <h2 className="text-lg font-bold">1. 훅 확인 (useMatchEventsStream)</h2>
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          value={inputValue}
          onChange={handleInputChange}
          inputMode="numeric"
          aria-label="훅 경기 id"
          className="w-32 rounded-md border border-input px-3 py-1 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-united-red px-3 py-1 text-sm text-primary-foreground"
        >
          연결
        </button>
        <button
          type="button"
          onClick={handleDisconnect}
          className="rounded-md border border-border px-3 py-1 text-sm hover:bg-muted"
        >
          해제 (matchId = null)
        </button>
      </form>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">matchId</dt>
        <dd>{matchId ?? 'null'}</dd>
        <dt className="text-muted-foreground">연결 주소</dt>
        <dd className="break-all">
          {matchId === null ? '-' : API_PATH.matchEventsStream(matchId)}
        </dd>
        <dt className="text-muted-foreground">status</dt>
        <dd>
          <strong>{status}</strong>
        </dd>
      </dl>
    </section>
  );
}

function SseCheckSection() {
  const [matchIdInput, setMatchIdInput] = useState(String(DEFAULT_MATCH_ID));
  const [eventNamesInput, setEventNamesInput] = useState(
    DEFAULT_SSE_EVENT_NAMES
  );
  const [readyState, setReadyState] = useState<number | null>(null);
  const [connectedUrl, setConnectedUrl] = useState<string | null>(null);
  const [logs, setLogs] = useState<SseLogEntry[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);
  const logIdRef = useRef(0);

  const appendLog = useCallback((entry: SseLogInput) => {
    logIdRef.current += 1;
    const logEntry: SseLogEntry = {
      ...entry,
      id: logIdRef.current,
      time: new Date().toLocaleTimeString('ko-KR'),
    };
    setLogs((previousLogs) =>
      [logEntry, ...previousLogs].slice(0, MAX_SSE_LOG_ENTRIES)
    );
  }, []);

  const closeEventSource = useCallback(() => {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
  }, []);

  useEffect(() => closeEventSource, [closeEventSource]);

  const handleMatchIdChange = (event: ChangeEvent<HTMLInputElement>) => {
    setMatchIdInput(event.target.value);
  };

  const handleEventNamesChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEventNamesInput(event.target.value);
  };

  const handleConnect = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeEventSource();

    const url = API_PATH.matchEventsStream(matchIdInput.trim());
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;
    setConnectedUrl(url);
    setReadyState(eventSource.readyState);
    appendLog({ kind: `connect → ${url}`, readyState: eventSource.readyState });

    const handleOpen = () => {
      setReadyState(eventSource.readyState);
      appendLog({ kind: 'open', readyState: eventSource.readyState });
    };

    const handleError = () => {
      setReadyState(eventSource.readyState);
      appendLog({ kind: 'error', readyState: eventSource.readyState });
    };

    const handleEvent = (messageEvent: MessageEvent<string>) => {
      appendLog({
        kind: messageEvent.type,
        readyState: eventSource.readyState,
        lastEventId: messageEvent.lastEventId,
        data: messageEvent.data,
      });
    };

    eventSource.addEventListener('open', handleOpen);
    eventSource.addEventListener('error', handleError);
    eventSource.addEventListener('message', handleEvent);
    parseEventNames(eventNamesInput).forEach((eventName) => {
      eventSource.addEventListener(eventName, handleEvent);
    });
  };

  const handleDisconnect = () => {
    closeEventSource();
    setReadyState(EventSource.CLOSED);
    appendLog({ kind: 'close (직접 종료)', readyState: EventSource.CLOSED });
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <section className="space-y-4 rounded-lg border border-border p-4">
      <h2 className="text-lg font-bold">2. 원본 이벤트 로그 (EventSource)</h2>
      <p className="text-sm text-muted-foreground">
        같은 출처의 /api/…/events/stream으로 연결합니다(로컬은 next.config
        rewrites가 백엔드로 넘김). 이름 없는 이벤트는 message로 받고, 이름 있는
        이벤트는 아래 목록에 적은 이름만 받을 수 있습니다.
      </p>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">연결 주소</dt>
        <dd className="break-all">{connectedUrl ?? '-'}</dd>
        <dt className="text-muted-foreground">readyState</dt>
        <dd>{readyState === null ? '-' : READY_STATE_LABELS[readyState]}</dd>
      </dl>
      <form onSubmit={handleConnect} className="flex flex-wrap gap-2">
        <input
          value={matchIdInput}
          onChange={handleMatchIdChange}
          inputMode="numeric"
          aria-label="SSE 경기 id"
          className="w-32 rounded-md border border-input px-3 py-1 text-sm"
        />
        <input
          value={eventNamesInput}
          onChange={handleEventNamesChange}
          aria-label="받을 이벤트 이름 (쉼표로 구분)"
          className="min-w-64 flex-1 rounded-md border border-input px-3 py-1 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-united-red px-3 py-1 text-sm text-primary-foreground"
        >
          연결
        </button>
        <button
          type="button"
          onClick={handleDisconnect}
          className="rounded-md border border-border px-3 py-1 text-sm hover:bg-muted"
        >
          종료
        </button>
        <button
          type="button"
          onClick={handleClearLogs}
          className="rounded-md border border-border px-3 py-1 text-sm hover:bg-muted"
        >
          로그 지우기
        </button>
      </form>
      <ol className="max-h-[32rem] space-y-2 overflow-auto text-sm">
        {logs.map((log) => (
          <li key={log.id} className="rounded-md border border-border p-2">
            <p>
              <span className="text-muted-foreground">{log.time}</span> ·{' '}
              <strong>{log.kind}</strong> · {READY_STATE_LABELS[log.readyState]}
              {log.lastEventId ? ` · id: ${log.lastEventId}` : ''}
            </p>
            {log.data !== undefined && (
              <pre className="mt-1 max-h-64 overflow-auto rounded bg-muted p-2 text-xs">
                {formatSseData(log.data)}
              </pre>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function MatchEventsTestPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Match Events Stream Test</h1>
      <p className="text-sm text-muted-foreground">
        커밋하지 않는 임시 확인 페이지입니다. 개발자 도구 Network 탭에서
        /api/matches/…/events/stream 요청(EventStream 탭)을 함께 확인하세요.
        종료된 경기는 204로 바로 closed가 됩니다.
      </p>
      <StreamHookSection />
      <SseCheckSection />
    </main>
  );
}
