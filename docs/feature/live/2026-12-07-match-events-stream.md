# 경기 실시간 중계 SSE 연결

- 작성일: 2026-12-07
- 관련 이슈: #87
- 이전 문서: 없음

## 배경 · 목표

라이브 페이지(`/live`)가 경기 중 변경을 바로 반영할 수 있게 백엔드 SSE(`GET /api/matches/{matchId}/events/stream`)에 연결한다.

- 백엔드 명세 기준으로 SSE는 **연결과 해제만 제공**한다. 경기 데이터 전송은 백엔드에서 추후 추가한다.
- 그래서 이번 작업은 연결을 열고, 연결 상태를 알려주고, 페이지를 떠날 때 닫는 것까지만 한다.
- 이벤트 조회 API(`GET /api/matches/{matchId}/events`) 연결은 이번 범위에서 제외한다.

### 범위

| 포함 | 제외 |
| --- | --- |
| `API_PATH.matchEventsStream` 경로 | 이벤트 조회 API 연결, BFF |
| 연결 훅 `useMatchEventsStream`과 연결 상태 | 연결될 때 조회 API로 현재 상태 다시 받기 |
| 페이지 이탈·경기 id 변경 시 연결 해제 | 데이터 이벤트 처리 (명세에 아직 없음) |
| | 연결할 경기 id 결정, 화면 연결 |

## 화면 · 컴포넌트 구성

| 레이어 | 위치 | 역할 |
| --- | --- | --- |
| d_features | `d_features/matches/api/useMatchEventsStream.ts` | `EventSource` 연결·해제, 연결 상태 반환 |
| f_shared | `f_shared/api/configs` | `API_PATH.matchEventsStream` |

## 데이터

| 항목 | 내용 |
| --- | --- |
| 백엔드 API | `GET /api/matches/{matchId}/events/stream` (`text/event-stream`) |
| BFF 경로 | 없음. 브라우저가 같은 출처의 `/api/...`로 바로 연결 → [data-flow § SSE 예외](../../architecture/data-flow.md#sse-예외) |
| schema / DTO | 없음 (데이터 이벤트가 아직 없음) |
| 조회 방식 | 클라이언트 `EventSource` |
| 캐시 수명 | 해당 없음 |

### 명세

| 상황 | 백엔드 동작 | 브라우저에서 보이는 것 |
| --- | --- | --- |
| 연결 성공 | `200`, 첫 이벤트 `event: connect` / `data: connected` | `open` → `connect` 이벤트 |
| 종료된 경기 (FT·AET·PEN) | 연결하지 않고 `204` | `error`, `readyState`가 `CLOSED` |
| 없는 경기, 잘못된 요청, 서버 오류 | `404`·`400`·`405`·`500` + JSON 에러 | `error`, `readyState`가 `CLOSED` |
| 2시간 경과 | 서버가 연결을 닫음 | `error`, `readyState`가 `CONNECTING` → 브라우저가 자동 재연결 |
| 네트워크 끊김 | — | `error`, `readyState`가 `CONNECTING` → 브라우저가 자동 재연결 |

- 끊긴 동안의 변경은 다시 보내주지 않는다. 백엔드는 연결될 때마다 조회 API로 현재 상태를 받으라고 안내한다(이번 범위 제외, 미해결 참고).
- 페이지를 떠날 때 `EventSource.close()`를 호출해야 한다.

### 연결 상태

| `status` | 조건 |
| --- | --- |
| `idle` | `matchId`가 `null`. 연결하지 않음 |
| `connecting` | 연결 시도 중, 또는 끊겨서 브라우저가 재연결 중 |
| `open` | `open` 또는 `connect` 이벤트를 받음 |
| `closed` | 오류 후 `readyState`가 `CLOSED`. 브라우저가 재연결하지 않음 |

## 상태

| 값 | 위치 (useState / 커스텀 훅 / Context) |
| --- | --- |
| 연결 상태 | `useMatchEventsStream` 안의 `useState` |

## 테스트 계획

브라우저 `EventSource`는 테스트 환경에 없으므로 가짜 클래스로 바꿔 검증한다.

| 대상 | 검증할 것 |
| --- | --- |
| `API_PATH.matchEventsStream` | 경로 |
| `useMatchEventsStream` | `null`이면 연결하지 않음, 연결 주소, `open`·`connect`로 `open`, 재연결 중 `connecting`, 종료 시 `closed`, 언마운트·경기 id 변경 시 `close()` |

## 로컬 확인

백엔드에 CORS 설정이 없어 로컬 개발 서버(`localhost`)에서는 연결이 막힌다. 확인할 때만 `next.config.ts`에 아래 설정을 넣고, 커밋하지 않는다.

```ts
async rewrites() {
  if (process.env.NODE_ENV !== 'development') return [];
  return [{ source: '/api/:path*', destination: `${process.env.API_BASE_URL}/api/:path*` }];
},
```

확인 결과 (2026-12-07):

| 경기 id | 응답 |
| --- | --- |
| `1557510` (진행 중) | `200 text/event-stream`, `event:connect` / `data:connected` |
| `1557450` (종료) | `204` |
| `1` (없는 경기) | `404 MATCH_NOT_FOUND_ERROR` |

- 개발 서버 프록시를 거쳐도 이벤트가 늦게 오지 않는다.

## 결정 사항

- 브라우저가 BFF를 거치지 않고 `/api/...`에 바로 연결한다 — BFF를 거치면 Next 서버가 시청자마다 긴 연결을 경기 내내 붙잡고, 연결 수도 2배가 된다.
- 상대 경로로 연결하고 `NEXT_PUBLIC_` 환경변수를 만들지 않는다 — 운영에서는 nginx가 같은 도메인에서 `/api`를 백엔드로 넘겨 같은 출처다.
- `204`와 `404`·`500`을 구분하지 않고 모두 `closed`로 둔다 — `EventSource`는 응답 상태코드를 알려주지 않는다.
- 데이터 이벤트 리스너를 미리 만들지 않는다 — 이벤트 이름과 `data` 형태가 명세에 없다.

## 미해결

에러 처리:

- `closed`가 된 원인을 구분하지 못한다. `EventSource`는 응답 상태코드를 알려주지 않아서 종료된 경기(`204`), 없는 경기(`404`), 서버 오류(`500`)가 모두 `closed`로 끝난다. 구분하려면 조회 API로 경기 상태를 확인하거나, 백엔드가 에러를 SSE 이벤트로 보내야 한다.
- `closed` 다음의 처리. 브라우저는 `CLOSED` 뒤에 다시 연결하지 않는다. 화면에 무엇을 보여줄지, 재시도 버튼을 둘지, 일정 시간 뒤 다시 연결할지 정해야 한다.
- 재연결이 길어질 때의 처리. 네트워크 문제로 `connecting`이 오래 이어질 때 화면에 무엇을 보여줄지, 언제 포기할지 정해야 한다.
