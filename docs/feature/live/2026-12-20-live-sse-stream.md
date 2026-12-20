# 라이브 페이지 SSE 연결

- 작성일: 2026-12-20
- 관련 이슈: #88
- 이전 문서: [./2026-12-20-live-bench-accordion.md](./2026-12-20-live-bench-accordion.md)

## 배경 · 목표

지금 `/live`는 `liveMatchMock`(목데이터)을 그린다. 백엔드의 SSE 엔드포인트에 연결해 **실제 경기 정보·이벤트·라인업**으로 화면을 채운다. 화면 구조는 바꾸지 않고, 데이터가 들어오는 방식과 `LiveMatch`로 바꾸는 변환만 추가한다.

| 포함 | 제외 |
| --- | --- |
| BFF SSE 프록시 `GET /bff/v1/match/live/stream` | 지난 경기 상세 (`/detail`) |
| 브라우저 `EventSource` 연결 훅, 재연결·종료 처리 | 서버가 보내지 않는 문장형 중계 본문 생성(AI 등) |
| 세 이벤트 payload의 zod 검증, `LiveMatch`로 변환 | 네비게이션 `isMatchLive` 연결 (별도 작업) |
| 연결 중 · 경기 없음(204) · 경기 전 · 종료 후 · 재연결 화면 상태 | 푸시 알림, 폴링 폴백 |

## 백엔드 계약

`GET /api/matches/live/events/stream` (`text/event-stream`). 확인한 출처: 요청 내용 + Swagger(`/v3/api-docs`).

- `matchId`를 보내지 않는다. 서버가 진행 중인 경기, 없으면 가장 가까운 예정 경기에 연결한다.
- 진행 중·예정 경기가 없으면 **204**. `EventSource`는 `onerror`가 불리고 `readyState`가 `CLOSED(2)`가 된다.
- 서버가 2시간 뒤 연결을 닫고 브라우저가 자동 재연결한다. 재연결 시 현재 경기가 바뀌어 있을 수 있다.
- 모든 data는 변경분이 아니라 **전체 상태**다. 받을 때마다 통째로 교체한다. 모든 JSON data에 `matchId`가 들어 있어 다른 경기의 데이터를 구분할 수 있다.

| 이벤트 | 시점 | data |
| --- | --- | --- |
| `connect` | 연결 직후 | 문자열 `connected` (JSON 아님) |
| `match-info` | 연결 직후, 경기 중 1분마다 | 경기 정보 전체 |
| `match-events` | 연결 직후, 이벤트가 바뀔 때 | 이벤트 목록 전체 |
| `match-lineup` | 연결 직후, 라인업·이벤트가 바뀔 때 | 라인업 전체 |

이름 붙은 이벤트라 `onmessage`로는 받지 못한다. 이벤트마다 `addEventListener`를 건다.

### payload

`match-info`: `matchId`, `date`(KST), `status`(`NS` `1H` `HT` `2H` `ET` `P` …), `round`, `venue`, `homeTeam`·`awayTeam`(`teamId` `name` `logo` `winner`), `score`(`home` `away`, 경기 전 null 가능), `elapsed`, `extra`(경기 전·종료 후 null).

`match-events`: `{ matchId, events[] }`. 이벤트는 `elapsedMinute` `extraMinute` `teamId` `teamName` `playerId` `playerName` `assistPlayerId` `assistPlayerName` `type`(`GOAL` `CARD` `SUBSTITUTION` `VAR`) `detail` `comments`. 교체는 `player`가 나가는 선수, `assistPlayer`가 들어오는 선수다. 경기 전에는 `events: []`.

`match-lineup`: `{ matchId, lineupStatus(AVAILABLE | NOT_AVAILABLE), home, away }`. 팀은 `teamId` `name` `logo` `formation` `coach` `startPlayers[]` `substitutes[]`. 선수는 `playerId` `name` `number` `position` `grid` `photo`와 선수별 기록 `goals[]`(`NORMAL` `PENALTY` `OWN_GOAL`) `assists[]` `cards[]`(`YELLOW` `RED` `SECOND_YELLOW`) `substitutions[]`(`direction` `IN` `OUT`, `counterpartPlayerId`)를 가진다. 각 기록은 `elapsedMinute`, `extraMinute`를 갖는다.

> 요청 메시지에는 라인업이 "구현 후 추가 예정"이었지만 Swagger에는 이미 스키마가 있다. 이 문서는 Swagger 스키마 기준으로 쓴다. 실제 응답과 다르면 zod 검증이 실패하므로 구현 중에 바로 드러난다.

## 데이터 흐름

브라우저는 백엔드를 직접 호출하지 않는다([data-flow](../../architecture/data-flow.md)). SSE도 BFF를 거친다.

```
[브라우저 EventSource] ─▶ /bff/v1/match/live/stream (Route Handler) ─▶ 백엔드 /api/matches/live/events/stream
```

| 항목 | 내용 |
| --- | --- |
| 백엔드 API | `API_PATH.liveMatchStream()` = `/api/matches/live/events/stream` |
| BFF 경로 | `BFF_PATH.liveMatchStream()` = `/bff/v1/match/live/stream` |
| schema / DTO | `e_entities/matches/model/schemas/`에 `LiveMatchInfoDTOSchema`, `LiveMatchEventsDTOSchema`, `LiveMatchLineupStreamDTOSchema`. 타입은 `model/types.ts` |
| 조회 방식 | 클라이언트 `EventSource`. 서버 prefetch·HydrationBoundary는 쓰지 않는다 |
| 캐시 수명 | 없음. 라우트는 `dynamic = 'force-dynamic'`, 응답은 `Cache-Control: no-cache, no-transform` |

### BFF 프록시 (`app/bff/v1/match/live/stream/route.ts`)

- `serverFetcher.get(API_PATH.liveMatchStream(), undefined, { headers: { Accept: 'text/event-stream' } })`로 연결하고 **본문 스트림을 그대로 흘려 보낸다.** 파싱·재가공하지 않는다.
- 업스트림이 **204**면 본문 없이 204를 돌려준다. 그 외 오류(4xx/5xx)는 JSON `{code, message}`를 BFF 에러 규칙대로 `toBffResponse`로 감싸 같은 상태코드로 돌려준다. 브라우저의 `EventSource`는 `text/event-stream`이 아닌 응답을 실패로 처리하고 종료한다.
- 응답 헤더: `Content-Type: text/event-stream; charset=utf-8`, `Cache-Control: no-cache, no-transform`, `Connection: keep-alive`, `X-Accel-Buffering: no`(프록시 버퍼링 방지).
- 브라우저가 끊으면 응답 스트림이 취소되고, 취소가 업스트림 본문까지 전달돼 백엔드 연결이 닫힌다. 5초 타임아웃은 헤더를 받으면 해제되므로 장기 연결에 영향이 없다.
- BFF 에러 코드는 `f_shared` 목록에 `LIVE_STREAM_UNAVAILABLE`(502, 업스트림 연결 실패)을 추가한다.

## 화면 · 컴포넌트 구성

| 레이어 | 위치 | 역할 |
| --- | --- | --- |
| app | `app/bff/v1/match/live/stream/route.ts` | SSE 프록시 |
| app | `app/live/page.tsx` | `LivePage`를 props 없이 렌더 |
| b_pages | `b_pages/live/LivePage.tsx` | `'use client'`. 훅을 호출하고 연결 상태·데이터 상태별 화면 분기 |
| b_pages | `b_pages/live/ui/LiveMatchView/` | 지금의 `LivePage` 본문(스코어보드 + `LiveBoard`)을 `match` props로 받는 표현 컴포넌트 |
| b_pages | `b_pages/live/ui/LiveConnectionNotice/` | "재연결 중" 안내 띠 |
| b_pages | `b_pages/live/model/` | `toLiveMatch.ts` 외 변환·선택 함수 |
| d_features | `d_features/liveMatch/` | `useLiveMatchStream` 훅, 스트림 상태 reducer |
| e_entities | `e_entities/matches/` | SSE 경로 상수 사용, schema·DTO 타입 |
| f_shared | `f_shared/api/configs` | `API_PATH`·`BFF_PATH`에 경로 추가, 에러 코드 |

`LiveBoard` 이하(피치·후보·중계·타임라인)는 `LiveMatch` 타입만 받으므로 바꾸지 않는다.

## 상태

| 값 | 위치 |
| --- | --- |
| 연결 상태 (`connecting` / `open` / `reconnecting` / `closed`) | `useLiveMatchStream` (`d_features/liveMatch`) |
| 받은 `info` · `events` · `lineup` | 같은 훅 안 `useReducer`. matchId별로 보관 |
| 선택한 중계 항목·필터 | 지금처럼 `LiveBoard` `useState` |

[state-management](../../architecture/state-management.md) 판단표에서 "서버 데이터"는 TanStack Query지만, SSE는 요청·응답이 아니라 **밀려 오는 전체 상태 교체**라 `queryFn`이 없다. 그래서 Query 캐시 대신 훅 안 reducer로 둔다. (판단표에 "SSE 스트림은 전용 훅" 예외 한 줄을 이번 docs PR에서 추가한다.)

### 훅: `useLiveMatchStream`

- `useEffect`에서 `new EventSource(BFF_PATH.liveMatchStream())`을 만들고, 정리 함수에서 `close()`한다. 라이브 페이지를 벗어나면 연결이 끊긴다.
- 리스너: `connect`(연결 확정), `match-info`, `match-events`, `match-lineup`. 각 data는 `JSON.parse` → zod `safeParse`. **검증에 실패한 메시지는 무시하고 이전 상태를 유지한다**(화면을 깨지 않는다).
- `onopen` → `open`. `onerror` 처리는 `readyState`로 가른다.
  - `CLOSED`: 서버가 204/비정상 응답으로 닫은 경우. 한 번도 `open`이 되지 못했으면 **경기 없음**, `open` 이후였으면 연결 끊김으로 다룬다. 훅은 재시도하지 않는다.
  - `CONNECTING`: 브라우저가 자동 재연결 중. 이전 데이터를 유지한 채 `reconnecting`으로 표시한다.
- **matchId 처리**: 메시지를 matchId별 버퍼에 쌓고, 현재 경기는 **가장 최근에 받은 `match-info`의 matchId**로 정한다. 다른 matchId의 events·lineup은 그 경기 버퍼에만 쌓고 화면에는 쓰지 않으며, 현재 경기가 바뀌면 이전 경기 버퍼를 버린다. 이벤트 도착 순서(info가 먼저인지)에 기대지 않는다.

### 연결·데이터 상태별 화면

| 상태 | 화면 |
| --- | --- |
| `connecting`, 아직 info 없음 | 스켈레톤 |
| 204 · 경기 없음 | `ClosedView` (기존) |
| info 있음, status `NS` | 스코어보드(킥오프 시각) + 라인업이 있으면 피치·후보. 중계 영역은 "경기 시작 전" 안내 |
| 진행 중 (`1H` `HT` `2H` `ET` `P` …) | 지금 화면 |
| 종료 (`FT` `AET` `PEN`) | 최종 스코어 + 피치·후보·중계 그대로 (`종료` 표시) |
| `lineupStatus: NOT_AVAILABLE` | 피치 자리에 "라인업이 아직 발표되지 않았습니다" 안내, 후보 숨김 |
| `reconnecting` | 현재 화면 위에 안내 띠. 데이터는 유지 |
| 열린 적 없이 오류 (네트워크 등) | 에러 안내 + 새로고침 버튼 |

## 변환: `toLiveMatch({ info, events, lineup })` (`b_pages/live/model`)

순수 함수. DTO → 화면 타입. 한 함수에 몰지 않고 아래처럼 나눈다.

| 함수 | 입력 → 출력 |
| --- | --- |
| `toLiveStatus(info.status)` | `LiveStatus`: `NS`→`upcoming`, 진행 중 코드→`live`, `FT`/`AET`/`PEN`→`finished`. 경기 없음(204)은 `closed` 그대로 |
| `toClock(info)` | `elapsed`/`extra` → `"67'"`, `"45+3'"`. null이면 빈 문자열, `HT`는 `하프타임` |
| `toLiveTeam(dto, score)` | 이름·코드·점수. `isUnited`는 `teamId === 33`(`MANCHESTER_UNITED_TEAM_ID`) |
| `toTeamLineup(team)` | `startPlayers`·`substitutes` → `TeamLineup`. `onPitch` = 선발 − `OUT` 선수 + `IN` 선수(`counterpartPlayerId`가 나간 선수의 `grid`를 물려받는다). `marks`는 선수의 `goals` `cards` `substitutions`에서 만든다 |
| `toCommentaryEntries(events, sides)` | 이벤트 → `CommentaryEntry[]`, 최신이 먼저 |

### 이벤트 → 중계 항목

- `id`: API에 이벤트 id가 없다. `${elapsedMinute}-${extraMinute}-${type}-${playerId}-${같은 키의 n번째}`로 만들어 목록이 통째로 교체돼도 같은 이벤트는 같은 id가 되게 한다(선택 상태 유지).
- `minute`: `"34'"`, `"45+2'"`.
- `side`: `teamId`가 `info`의 홈/원정 중 어디인지, 그리고 그 팀이 맨유인지로 `united`/`opponent`를 정한다.
- `kind`: `GOAL`→`goal`(`detail`이 Penalty면 `penalty`), `CARD`→`yellowCard`(`Yellow Card`) / `redCard`(`Red Card`, `Second Yellow`), `SUBSTITUTION`→`sub`, `VAR`→`var`(신규).
- `playerIds`: `[playerId, assistPlayerId]` 중 null 제외.
- `text`: 서버는 문장형 중계 본문을 주지 않는다. `type`/`detail`/선수명으로 한국어 한 줄을 만들고(`골 — 브루누 (도움 쿠냐)`, `교체 — A 아웃, B 투입`), `comments`가 있으면 덧붙인다. 선수명은 API가 준 그대로 쓴다.
- 목데이터에만 있던 `chance`(찬스), `period`(경기 시작·전반 종료) 항목은 API에서 오지 않는다. `CommentaryKind`에서 `chance`는 쓰지 않게 되며, `period`는 `info.status`가 바뀔 때 만들지 않는다(이번 범위 제외).
- `kind: 'var'`를 위해 `CommentaryPane/configs.ts`에 아이콘·라벨을 추가한다.

### 기존 목데이터

`b_pages/live/model/mockData.ts`와 `liveMatchMock` export는 운영 경로에서 쓰이지 않게 되므로 삭제한다. 테스트는 `test/fixtures/liveMatch.ts`를 그대로 쓴다.

## 테스트 계획

SSE 자체는 `EventSource`를 흉내 내는 테스트 더블로 검증한다. `configs.ts` `types.ts` `schemas/`는 테스트하지 않는다.

| 대상 | 검증할 것 |
| --- | --- |
| `route.ts` | 업스트림 200이면 본문을 그대로 전달하고 SSE 헤더를 붙인다 / 204면 204 / 에러면 상태코드·`{code,message}` / 연결 예외면 502 |
| `useLiveMatchStream` | 연결·정리(`close` 호출) / 세 이벤트 수신 시 상태 교체 / 잘못된 JSON·스키마 불일치 메시지 무시 / `CLOSED`+한 번도 안 열림 → 경기 없음 / `CONNECTING` 오류 → `reconnecting`, 데이터 유지 |
| 스트림 reducer | matchId별 버퍼, 현재 경기 전환 시 이전 경기 폐기, 도착 순서가 뒤집혀도 같은 결과 |
| `toLiveStatus` `toClock` | 상태 코드별, `elapsed`/`extra` null·추가 시간 |
| `toTeamLineup` | 교체 반영(`onPitch`), 나간 선수의 `grid` 상속, `marks`(골·카드·교체·자책골) |
| `toCommentaryEntries` | kind 매핑, 페널티·퇴장, id 안정성, `playerIds`, 최신순, 팀 구분 |
| `LivePage` | 연결 중 / 경기 없음 / 경기 전 / 진행 중 / 종료 / 라인업 없음 / 재연결 안내 / 오류 화면 |

## 결정 · 열린 질문

확정이 필요한 것에는 **제안**을 적었다.

1. **상태 이름**: 기존 `LiveStatus`(`live | closed`)에 `upcoming`, `finished`를 추가하고 `closed`는 "경기 없음"으로 유지한다. (제안)
2. **경기 전(`NS`) 화면**: 라인업이 있으면 보여주고 중계 영역은 안내만 둔다. (제안)
3. **선수명 언어**: API가 준 값을 그대로 쓴다. 한국어 이름이 필요하면 별도 매핑이 필요하다. 목데이터의 `name`/`nameEn` 구분은 `name`에 API 값을 넣고 `nameEn`은 같은 값을 쓴다.
4. **이벤트 도착 순서**: info 이전에 events·lineup이 먼저 와도 matchId별 버퍼로 처리한다.
5. **자책골**: `OWN_GOAL`은 골 마크를 득점자에게 달지 않는다. 중계 항목의 `side`는 이벤트의 `teamId`를 그대로 따른다(서버가 어느 팀으로 기록하는지는 구현 중 실제 응답으로 확인).
6. **PR 분할**: 구현 PR 하나(BFF + 훅 + 변환 + 화면)로 올린다. 크면 `BFF·entity·훅`과 `변환·화면 연결` 두 개로 나눈다.
