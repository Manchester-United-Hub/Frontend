# 라이브 페이지 SSE 직접 연결로 변경

- 작성일: 2026-12-21
- 관련 이슈: #88
- 이전 문서: [./2026-12-20-live-sse-stream.md](./2026-12-20-live-sse-stream.md)

## 배경 · 목표

이전 문서는 SSE도 BFF를 거치기로 하고 BFF 프록시(`/bff/v1/match/live/stream`)를 설계했다. 그런데 dev에는 이미 [경기 실시간 중계 SSE 연결](./2026-12-07-match-events-stream.md)(#95, #96)이 머지되어 있고, 거기서 **SSE는 BFF를 거치지 않고 브라우저가 `EventSource`로 `/api/...`에 바로 연결한다**고 정했다([data-flow § SSE 예외](../../architecture/data-flow.md#sse-예외)). 두 방침이 충돌하므로 이 문서는 이전 문서의 **BFF 프록시 부분을 대체**하고, dev의 방침에 맞춘다. 이전 문서의 나머지(백엔드 계약, 변환, 화면 상태, 훅의 상태 처리)는 그대로 유효하다.

| 포함 | 제외 |
| --- | --- |
| BFF 프록시와 그 부속(entity 함수, 에러 코드, 경로 상수, 테스트) 제거 | 백엔드 `/api/matches/live/events/stream` 응답 지연 해결 (백엔드 몫) |
| 훅이 `API_PATH.liveMatchStream()`으로 직접 연결 | `useMatchEventsStream`(#96) 정리 |
| 로컬 개발에서 연결하는 방법 | 204와 5xx 구분 (아래 열린 질문) |

## 바뀌는 것

BFF를 거칠 때의 이유는 "브라우저는 백엔드를 직접 호출하지 않는다"는 일반 규칙이었다. SSE는 이 규칙의 예외다. BFF가 시청자마다 긴 연결을 경기 내내 붙잡고, 연결 수도 2배가 되기 때문이다.

```
이전: [EventSource] ─▶ /bff/v1/match/live/stream ─▶ 백엔드 /api/matches/live/events/stream
이후: [EventSource] ─▶ /api/matches/live/events/stream  (운영: nginx가 같은 도메인에서 백엔드로 전달)
```

| 항목 | 이전 | 이후 |
| --- | --- | --- |
| 연결 주소 | `BFF_PATH.liveMatchStream()` | `API_PATH.liveMatchStream()` (상대 경로) |
| BFF Route Handler | `app/bff/v1/match/live/stream/route.ts` | 삭제 |
| entity 서버 함수 | `e_entities/matches/api/server/liveMatchStream.ts` (`openLiveMatchStream`) | 삭제 |
| BFF 경로 상수 | `BFF_PATH.liveMatchStream` | 삭제. `API_PATH.liveMatchStream`은 유지 |
| BFF 에러 코드 | `LIVE_STREAM_UNAVAILABLE` | 삭제 |
| 응답 헤더 처리(`text/event-stream`, `X-Accel-Buffering`) | BFF가 붙임 | 백엔드·nginx 몫 |
| 204 · 오류 응답 처리 | BFF가 204는 204로, 오류는 `{code, message}`로 | 백엔드 응답이 그대로 브라우저에 도달 |

유지하는 것: zod 스키마(`e_entities/matches/model/schemas/liveStream.ts`), DTO 타입, `useLiveMatchStream`의 리스너·reducer·`parseLiveStreamMessage`, 변환 함수, 화면. 검증과 상태 반영은 원래 브라우저 쪽에 있었으므로 바뀌지 않는다.

### 훅: `useLiveMatchStream`

- `new EventSource(API_PATH.liveMatchStream())`로 연결하는 한 줄만 바뀐다. 정리 함수의 `close()`, 이벤트별 리스너, `readyState`로 가르는 `onerror` 처리는 이전 문서 그대로다.
- `EventSource`는 응답 상태코드를 알려주지 않는다. 이전에도 BFF가 에러를 JSON으로 돌려줘도 브라우저는 `text/event-stream`이 아닌 응답을 같은 방식으로 실패 처리했으므로, **연결 상태 구분은 BFF를 빼도 달라지지 않는다.**

## 로컬 개발

백엔드가 CORS를 허용하지 않아 `localhost`에서 `/api/...`로 직접 연결하면 막힌다. 운영은 nginx가 같은 출처로 전달하므로 문제없다. 로컬에서 확인할 때만 `next.config.ts`에 아래 rewrite를 넣고 **커밋하지 않는다**([2026-12-07 문서 § 로컬 확인](./2026-12-07-match-events-stream.md#로컬-확인)과 같은 방법).

```ts
async rewrites() {
  if (process.env.NODE_ENV !== 'development') return [];
  return [{ source: '/api/:path*', destination: `${process.env.API_BASE_URL}/api/:path*` }];
},
```

## 테스트 변경

| 대상 | 변경 |
| --- | --- |
| `test/app/bff/v1/match/live/stream/route.test.ts` | 삭제 (대상이 사라짐) |
| `test/e_entities/matches/api/server/liveMatchStream.test.ts` | 삭제 (대상이 사라짐) |
| `test/d_features/liveMatch/model/useLiveMatchStream.test.tsx` | 연결 주소 기대값을 `API_PATH.liveMatchStream()`으로 변경. 나머지 케이스는 그대로 |

삭제한 두 파일의 검증 항목(본문 그대로 전달, 204, 에러 변환)은 BFF와 함께 사라지는 동작이라 다른 곳으로 옮기지 않는다. 약화가 아니라 대상 제거다.

## 확인한 것: 백엔드 응답 지연

2026-12-21에 운영 서버(`https://www.manuhub.kro.kr`)로 직접 확인했다.

| 요청 | 결과 |
| --- | --- |
| `GET /api/rank/premier-league` | 400, 0.11초 (서버는 살아 있음) |
| `GET /api/matches/1/events/stream` (#96 엔드포인트, 없는 경기) | 404, 0.04초 |
| `GET /api/matches/live/events/stream` (`Accept` 있음·없음 모두) | **10초 동안 헤더도 본문도 오지 않고 타임아웃** |

- 연결(TCP)은 즉시 맺히는데 응답이 시작되지 않는다. BFF를 거치지 않은 직접 호출이므로 **BFF를 빼도 이 증상은 사라지지 않는다.** 이 엔드포인트가 아직 배포되지 않았거나, 경기 조회에서 멈추거나, nginx가 응답을 버퍼링하는 경우로 추정되지만 프런트에서는 원인을 가릴 수 없다.
- 백엔드에 확인을 요청해야 한다. 응답 헤더는 경기가 없을 때(204)도 즉시 와야 한다.
- 이 문제가 풀리기 전에는 실제 payload를 확인하지 못했으므로, 스키마는 계속 Swagger 기준이다.

## 결정 사항

- BFF 프록시를 만들지 않고 `EventSource`가 `/api/...`로 직접 연결한다 — dev의 [SSE 예외](../../architecture/data-flow.md#sse-예외)와 일치시키고, 시청자마다 Next 서버가 긴 연결을 붙잡는 일을 피한다.
- 라이브 엔드포인트도 상대 경로를 쓰고 `NEXT_PUBLIC_` 환경변수를 만들지 않는다 — #96과 같은 이유.
- 구현 PR(#105)을 새로 만들지 않고, 이 문서 PR 뒤에 제거·수정 커밋을 쌓는다.

## 열린 질문

1. **`useMatchEventsStream`(#96)과 `useLiveMatchStream`이 공존한다.** 전자는 `matchId` 경기의 연결 상태만 다루고 아직 어디에서도 쓰이지 않는다. 후자는 진행 중 경기를 자동 선택해 데이터까지 처리한다. 이번 범위에서는 #96을 건드리지 않는다. 라이브 페이지가 후자만 쓰면 전자가 쓰이지 않는 코드로 남으므로, 정리 여부는 #96 작성자와 정한다.
2. **204와 5xx를 구분하지 못한다.** 두 경우 모두 `CLOSED`가 되어 "경기 없음"으로 보일 수 있다. 구분하려면 백엔드가 에러를 SSE 이벤트로 보내거나 조회 API로 경기 상태를 확인해야 한다(#96 문서의 같은 항목과 동일). 이번 범위에서는 구분하지 않는다.
3. **`API_PATH.matchEventsStream`(#96)과 `API_PATH.liveMatchStream`이 같은 객체에 공존한다.** 경로가 달라(경기 id 지정 / 자동 선택) 충돌은 없다.
