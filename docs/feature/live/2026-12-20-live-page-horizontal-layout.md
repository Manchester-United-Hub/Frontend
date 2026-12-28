# 라이브 페이지 가로 피치 레이아웃

- 작성일: 2026-12-20
- 관련 이슈: #88
- 이전 문서: [./2026-11-02-live-page-ui.md](./2026-11-02-live-page-ui.md)

## 배경 · 목표

라이브 페이지(`/live`)의 라인업·중계 배치를 다시 짠다. 이전 문서의 "왼쪽 라인업 / 오른쪽 중계 2단"과 "팀 전환 토글이 있는 하프 피치"를 대체한다.

- 두 팀 22명을 **가로 풀 피치 하나**에 함께 보여준다. 왼쪽 절반은 왼쪽 팀, 오른쪽 절반은 오른쪽 팀이고, 각 팀은 포메이션(`grid`)대로 배치한다.
- **홈 팀이 항상 왼쪽**이다. 맨유가 원정이면 오른쪽에 둔다. (이전 문서의 "맨유는 항상 왼쪽"을 바꾼다.)
- 피치 아래에 후보 명단을 팀별로 두고, 그 아래에 문자중계를 세로 한 줄로 보여준다.
- 문자중계 항목을 누르면 그 항목에 나오는 선수가 피치와 후보 명단에서 강조된다.
- 이번 작업도 **UI만** 한다. 목데이터로 그리고, SSE·조회 연결은 하지 않는다.

시안은 2026-12-20에 3안(센터라인 / 전광판 일체형 / 중계 연동형)을 비교해 중계 연동형에 후보 명단을 더한 안으로 확정했다. 시안 원본은 claude.ai/design 프로젝트에 둔다.

### 범위

| 포함 | 제외 |
| --- | --- |
| 가로 풀 피치, 팀별 포메이션 배치, 홈 팀 왼쪽 | SSE 연결, 조회, DTO → 화면 타입 변환 |
| 팀별 후보 명단 (교체 투입·아웃 표시) | 이벤트로 라인업을 다시 계산하는 로직 |
| 문자중계 목록, 팀 필터 | 새 중계 항목 등장 애니메이션 |
| 중계 항목 선택 → 피치·후보 강조 | 선수 id가 없는 중계 항목을 이벤트와 맞추는 일 |
| 시간대별 타임라인 막대 | 스탯 줄, 포메이션 전환 버튼 |
| 모바일 세로 피치 | 모바일 메뉴 |

## 화면 · 컴포넌트 구성

데스크톱(`md` 이상):

```
┌───────────────── LiveScoreboard (변경 없음) ─────────────────┐
┌──────────────────────── PitchBoard ─────────────────────────┐
│ 맨유 4-3-3                                     빌라 4-4-2    │
│  GK  DF   MF   FW   │   FW   MF   DF   GK                   │
│  (왼쪽 팀 →)        │        (← 오른쪽 팀)                   │
└─────────────────────────────────────────────────────────────┘
┌── BenchPanel (왼쪽 팀) ──┐ ┌── BenchPanel (오른쪽 팀) ──┐
│ 맨유 후보  ①요로 ②쇼 …    │ │               빌라 후보 …   │
└─────────────────────────┘ └──────────────────────────┘
┌─ FocusCaption ──────────────────────────── 선택 해제 ─┐
 TimelineStrip   왼쪽 팀 이벤트는 막대 위, 오른쪽 팀은 아래
 문자중계 [전체|맨유|빌라]
 ┃ 67' 찬스  음뵈모의 …        (왼쪽 테두리: 맨유 red, 상대 검정)
```

모바일(`md` 미만): 피치를 세로로 세운다. 왼쪽 팀이 위, 오른쪽 팀이 아래이고, 후보는 2열 그대로 둔다. 타임라인 막대는 숨긴다.

| 레이어 | 위치 | 역할 |
| --- | --- | --- |
| b_pages | `b_pages/live/LivePage.tsx` | `status` 분기, 스코어보드 아래에 `LiveBoard` 배치 |
| b_pages | `b_pages/live/ui/LiveBoard/` | `'use client'`. 선택한 중계 항목·필터 상태를 갖고 피치·후보·중계를 묶는다 |
| b_pages | `b_pages/live/ui/PitchBoard/` | `PitchBoard`, `PitchLines`, `PlayerToken`, `PlayerMarks` |
| b_pages | `b_pages/live/ui/BenchPanel/` | 팀별 후보 명단 |
| b_pages | `b_pages/live/ui/CommentaryPane/` | `CommentaryPane`(필터·목록), `CommentaryItem`, `PeriodNote`, `FocusCaption`, `TimelineStrip` |
| b_pages | `b_pages/live/model/` | `configs.ts`, `toPitchPositions.ts`, `selectPitchTeams.ts`, `selectBenchPlayers.ts`, `selectCommentary.ts` |
| f_shared | `ui/tokens/colors.css`, `app/globals.css` | 피치·카드 색 토큰 |

이전 문서의 `LineupPane`, `Pitch`, `RosterTabs`, `RosterRow`는 만들지 않는다.

### 피치

- 가로는 `aspect-[2/1]`, 모바일 세로는 `aspect-[68/112]`. 잔디 2톤 줄무늬와 SVG 라인(`PitchLines`)은 방향별로 두 벌을 두고 CSS로 전환한다.
- 토큰: 번호 원 + 이름. 맨유는 `bg-united-red`, 상대는 `bg-foreground text-background`, GK는 `bg-pitch-gk`.
- 마크: 골(`Goal`, 2골부터 숫자), 경고·퇴장(카드 칩), 교체 투입(`ArrowUp`, `text-win`). 시각 마크마다 스크린리더용 텍스트를 함께 둔다.
- 강조: 선택한 항목의 선수 id가 피치에 있으면 그 선수를 키우고 나머지는 흐리게 한다. 피치에 해당 선수가 없으면 흐리게 하지 않는다.

### 후보 명단

- 팀별 패널 하나씩. 구성은 `substitutes` 전체 + 교체로 나간 선발 선수다. 나간 선수는 `↓ 60'`, 들어온 선수는 `↑ 60'`을 붙인다.
- 선택한 항목의 선수가 이 팀 후보에 있으면 그 칩을 강조하고 나머지를 흐리게 한다. 판단은 패널마다 따로 한다.

### 문자중계

- 목록은 `<ol>` 한 줄, 최신이 맨 위. 항목은 시간 · 종류(아이콘+제목) · 본문이고, 왼쪽 테두리 색이 팀을 나타낸다(맨유 `united-red`, 상대 `foreground`).
- 골은 굵게 표시한다. 중립 항목(경기 시작, 전반 종료 등)은 회색 띠로 보여주고 선택할 수 없다.
- 팀 필터는 `전체 / 왼쪽 팀 이름 / 오른쪽 팀 이름` 순서다. 필터를 걸어도 중립 항목은 남는다.
- 항목은 `<button aria-pressed>`다. 선택한 항목은 노란 배경으로 표시하고, 같은 항목을 다시 누르면 해제된다.
- `FocusCaption`은 선택한 항목의 시간·종류·본문을 피치 아래에 한 줄로 보여주고 `선택 해제` 버튼을 둔다. 선택이 없으면 안내 문구를 보여준다. `aria-live="polite"`.
- `TimelineStrip`은 0~90분 막대 위에 항목을 아이콘으로 찍는다. 막대 위는 왼쪽 팀, 아래는 오른쪽 팀이고, 아이콘을 누르면 목록과 같은 항목이 선택된다. 추가 시간은 90분 위치에 모은다.

## 데이터

| 항목 | 내용 |
| --- | --- |
| 백엔드 API | 이번 작업 없음 |
| BFF 경로 | 이번 작업 없음 |
| schema / DTO | 이번 작업 없음. 화면 타입만 바꾼다 |
| 조회 방식 | 목데이터 (`b_pages/live/model/mockData.ts`) |
| 캐시 수명 | 해당 없음 |

화면 타입 변경:

- `CommentaryEntry`에 `playerIds: number[]`를 추가한다. 항목에 관련된 선수의 id이고, 없으면 빈 배열이다. 연동 강조의 입력값이다.
- `LiveMatch.lineups`는 그대로 `Record<MatchSide, TeamLineup>`다. 좌우는 `home.isUnited`로 정한다.

### 피치 좌표: `toPitchPositions(players, placement)`

`grid`를 파싱해 행 수 R과 행별 인원 n을 구한다. 왼쪽 팀 기준 값이다.

- x = 5.5% + (row − 1) × (44% − 5.5%) / (R − 1) → GK 5.5%, 최전방 44%. 행 수가 달라도 하프라인을 넘지 않는다.
- y = 50% + (col × 100% / (n + 1) − 50%) × 1.12 → 가로 폭을 조금 벌려 토큰이 겹치지 않게 한다.
- col 1은 팀이 앞을 볼 때 왼쪽이다. 왼쪽 팀은 col 1이 위쪽이다. 실제 API 방향이 반대면 `configs.ts` 상수 하나로 뒤집는다.
- 오른쪽 팀은 같은 값을 180° 돌려 `(100 − x, 100 − y)`로 둔다.
- 모바일 세로 배치는 `PlayerToken`이 같은 값에서 구한다: `left = 100 − y`, `top = x`. 왼쪽 팀이 위에서 아래로 공격하게 된다.
- `grid`가 없거나 형식이 틀린 선수는 결과에서 뺀다.

### 중계 필터: `selectCommentary(entries, filter)`

- `all`이면 그대로, `united`/`opponent`면 해당 팀 + `neutral`을 남긴다. 순서는 유지한다.

## 상태

| 값 | 위치 (useState / 커스텀 훅 / Context) |
| --- | --- |
| 선택한 중계 항목 id | `LiveBoard` `useState` |
| 중계 팀 필터 | `LiveBoard` `useState` |
| 경기 데이터 | 지금은 `LivePage`가 목데이터를 props로 전달. SSE 작업에서 [state-management](../../architecture/state-management.md) 판단표로 다시 정한다 |

- 선택한 항목이 필터에 가려져도 선택은 유지한다. 피치 강조와 `FocusCaption`은 필터와 무관하게 선택 항목을 따른다.

## 테스트 계획

테스트 fixture는 `test/fixtures/liveMatch.ts`에 둔다. `configs.ts`, `types.ts`는 테스트하지 않는다.

| 대상 | 검증할 것 |
| --- | --- |
| `toPitchPositions` | 4-3-3 · 4-2-3-1 좌표, 오른쪽 팀 반전, `null`·잘못된 `grid` 제외, GK만 있는 경우 |
| `selectPitchTeams` | 홈이 맨유일 때·원정일 때 좌우 순서 |
| `selectBenchPlayers` | 후보 + 교체 아웃 선수, 순서, 교체가 없는 경우 |
| `selectCommentary` | 필터별 결과, `neutral` 유지, 순서 유지 |
| `PlayerMarks` / `PlayerToken` / `PitchLines` | 마크 종류별 표시, 2골 숫자, GK·상대 스타일, 강조·흐림 |
| `PitchBoard` | 22명 렌더, 좌우 팀 라벨과 포메이션, 홈이 원정일 때 순서, 강조 대상이 없으면 흐리지 않음 |
| `BenchPanel` | 후보와 교체 표시, 강조·흐림 |
| `CommentaryItem` / `PeriodNote` | 종류별 제목, 팀 색, 골 강조, `aria-pressed`, 선택 콜백 |
| `CommentaryPane` | 필터 동작, 중립 항목 유지, 선택 토글 |
| `FocusCaption` / `TimelineStrip` | 선택·해제, 안내 문구, 아이콘 위치와 선택 콜백 |
| `LiveBoard` | 항목 선택 시 피치·후보·캡션이 함께 바뀜 |
| `LivePage` (기존 확장) | `live`면 스코어보드와 보드, `closed`면 `ClosedView` |

## 결정 사항

- 피치 하나에 두 팀을 함께 그린다 — 두 팀 배치를 한눈에 비교하고, 팀 전환 토글을 없애 인터랙션을 줄인다.
- 홈 팀을 왼쪽에 둔다 — 스코어보드의 홈/원정 순서와 맞춘다.
- 문자중계는 좌우 버블 대신 세로 한 줄로 바꿨다 — 피치가 좌우 구도를 맡으니 중계는 읽기 편한 한 줄이 낫다. 팀은 왼쪽 테두리 색으로 구분한다.
- 중계 항목과 선수를 연결한다 — 누가 어디서 한 일인지 피치에서 바로 확인할 수 있다. 입력값은 `playerIds`다.
- 모바일에서는 타임라인 막대를 숨긴다 — 좁은 화면에서 아이콘이 겹쳐 누르기 어렵고, 목록으로 같은 일을 할 수 있다.
- 후보 명단은 접지 않고 항상 보여준다 — 교체 연동 강조를 쓰려면 보여야 한다. 모바일에서 문자중계가 아래로 밀리는 문제는 실제 화면을 보고 접을지 정한다.
- 피치 잔디 2톤·라인·테두리, GK 노랑, 경고 카드 노랑은 `colors.css` 토큰으로 추가한다(`pitch`, `pitch-stripe`, `pitch-line`, `pitch-border`, `pitch-gk`, `card-yellow`). 퇴장 카드는 `united-red`를 쓴다.
- 이전 문서에서 그대로 가져온 것: 스코어보드, 화면 타입 분리, `grid` 기반 좌표 계산, 토큰 `id` key + `motion-safe:` 트랜지션, 새 페이지의 `routes`·GNB 처리.

### 작업 분할

#90(뼈대) 위에 쌓는 스택 PR 3개다. #90이 `dev`에 머지되면 각 PR의 base를 순서대로 `dev`로 바꾼다.

| 순서 | 브랜치 | 내용 |
| --- | --- | --- |
| 1 | `chore/document-live-horizontal-layout` | 이 문서 |
| 2 | `feature/add-live-pitch-board` | 색 토큰, `toPitchPositions`, `selectPitchTeams`, `selectBenchPlayers`, 피치·후보 패널, `LivePage` 연결 |
| 3 | `feature/add-live-commentary-feed` | `playerIds`, `selectCommentary`, 문자중계·타임라인·캡션, `LiveBoard`로 연동 |

- 각 PR은 `tsc`, `eslint`, `vitest`, 미러 정합성 검사 통과를 완료 기준으로 한다.

## 미해결

- `playerIds`를 실제로 채울 수 있는지. 경기 이벤트 API 응답에는 `playerId`와 `assistPlayerId`(교체는 투입 선수)가 있어 이벤트 기반이면 만들 수 있다. 하지만 지금 화면은 문장 형태의 중계 본문을 가정하는데, 그 본문의 출처와 선수 id 제공 여부는 확인하지 못했다. SSE 연결 작업에서 정한다.
- 이벤트에 고유 id가 없어 항목 선택 key를 만들 방법. 지금은 목데이터의 `id`를 쓴다.
- 모바일에서 후보 명단을 접을지. 실제 화면에서 보고 정한다.
- 중계 피드가 길어질 때 높이를 제한할지. SSE 연결 후 다시 본다.
- `grid` col 방향이 실제 API와 같은지. SSE 작업 때 실데이터로 확인한다.
