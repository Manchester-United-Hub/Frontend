# 라이브 페이지 후보 명단 모바일 아코디언

- 작성일: 2026-12-20
- 관련 이슈: #88
- 이전 문서: [./2026-12-20-live-page-horizontal-layout.md](./2026-12-20-live-page-horizontal-layout.md)

## 배경 · 목표

이전 문서는 후보 명단을 접지 않고 항상 보여주기로 했고, 모바일에서 접을지는 실제 화면을 보고 정하기로 남겨 두었다. 모바일에서 후보 명단 두 개가 피치와 문자중계 사이를 길게 차지해 문자중계가 아래로 밀리므로, **모바일에서만 후보 명단을 아코디언으로 접는다.** 이 문서가 이전 문서의 "후보 명단은 접지 않고 항상 보여준다"와 "모바일에서 후보 명단을 접을지" 항목을 대체한다.

## 동작

| 화면 | 상태 |
| --- | --- |
| 모바일(`md` 미만) | 기본은 접힘. 제목 줄 전체가 토글 버튼이고 오른쪽 chevron이 펼치면 180도 돈다. 두 팀 패널은 각각 따로 열고 닫는다 |
| 데스크톱(`md` 이상) | 항상 펼침. 토글 버튼은 클릭되지 않고 chevron은 숨긴다 |

- 중계 항목 선택 로직은 그대로다. 접힌 상태에서도 후보 선수 강조·흐림 판단은 계산하고, 펼치면 강조된 상태로 보인다.

## 구현

- `b_pages/live/ui/BenchPanel/BenchPanel.tsx`만 바꾼다. Headless UI `Disclosure`를 쓴다(프로젝트 원칙: 동작이 있는 UI는 Headless UI).
- 패널은 `static`으로 항상 렌더하고, `max-md:not-data-open:hidden`으로 모바일에서 접힌 때만 감춘다. 데스크톱에서는 열림 상태와 무관하게 보인다.
- 토글 버튼은 `md:pointer-events-none`으로 데스크톱에서 클릭을 막고, chevron은 `md:hidden`이다.
- 제목은 `h2` 안에 버튼을 두어 기존 heading 구조와 접근 이름(`맨유 후보`)을 유지한다.

## 테스트

`test/b_pages/live/ui/BenchPanel/BenchPanel.test.tsx`에 두 가지를 추가했다.

- 접힌 상태로 시작(`aria-expanded=false`)하고 누르면 펼쳐진다(`data-open`).
- 데스크톱에서 토글이 눌리지 않는다(`md:pointer-events-none`).

jsdom은 미디어 쿼리를 적용하지 않으므로 화면 폭에 따른 표시·숨김 자체는 테스트하지 않고 클래스로만 확인한다.

## 결정 · 알려진 한계

- 데스크톱의 토글 무효화는 CSS로만 한다. 데스크톱에서도 스크린리더는 `aria-expanded=false`로 읽을 수 있다. 문제가 되면 `matchMedia`로 상태를 맞춘다.
- 후보가 접힌 채로 중계 항목을 눌러 후보 선수가 강조되면 강조가 가려진다. 자동으로 펼칠지는 정하지 않았다.

## 시안

claude.ai/design `manu-shadcn/ui` 프로젝트의 라이브 페이지(`hub-match-unified.jsx`, `ds/live.css`)에 같은 동작을 반영했고, `manuhub-designs.vercel.app`에 올렸다.
