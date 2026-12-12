# UI 가이드 — AI 뉴스 수집기

앱 이름은 **AI 뉴스 수집기**. 메인 화면은 뉴스를 카드로 보여주는 대시보드다. 스택은 Next.js 16 / React 19 / Tailwind CSS 4이며, 요구사항 기준은 `PRD.md`(6.3 카드 목록, 6.4 카테고리 필터, 6.5 카테고리 관리)다.

## 1. 디자인 원칙

- **깔끔함:** 장식을 줄이고 여백과 얇은 테두리로 영역을 구분한다. 그림자는 최소한만 쓴다.
- **읽기 편함:** 본문은 충분한 행간과 대비를 확보하고, 한 카드의 정보 위계(제목 > 요약 > 메타)를 분명히 한다.
- **강조색:** 버튼·선택 상태 같은 UI 강조는 indigo 하나다. 뉴스 카드만 카테고리별 색(아래 3.3절)을 쓰고, 나머지는 중립색(zinc)이다.
- **Tailwind 유틸리티 우선:** 임의 값(`w-[137px]` 등)과 별도 CSS를 피하고, 반복되는 값만 `globals.css`의 `@theme`에 토큰으로 둔다.
- **다크 모드:** 헤더 오른쪽 위 토글(`theme-toggle.tsx`)로 `<html>`의 `dark` 클래스를 전환하고 `localStorage("theme")`에 저장한다. 저장값이 없으면 시스템 설정을 따른다(`layout.tsx`의 인라인 스크립트). `globals.css`의 `@custom-variant dark`로 `dark:` 접두어가 클래스 기반이다. 모든 색은 라이트/다크 쌍으로 정의한다.

## 2. 디자인 토큰

### 색상

| 용도 | 라이트 | 다크 |
|---|---|---|
| 페이지 배경 | `bg-zinc-50` | `dark:bg-zinc-950` |
| 카드/표면 | `bg-white` | `dark:bg-zinc-900` |
| 테두리 | `border-zinc-200` | `dark:border-zinc-800` |
| 본문 텍스트 | `text-zinc-900` | `dark:text-zinc-100` |
| 보조 텍스트(요약) | `text-zinc-600` | `dark:text-zinc-400` |
| 메타 텍스트(출처·날짜) | `text-zinc-500` | `dark:text-zinc-400` |
| 강조(선택, 주요 버튼) | `bg-indigo-600 text-white` | `dark:bg-indigo-500` |
| 강조 hover | `hover:bg-indigo-700` | `dark:hover:bg-indigo-400` |
| 오류 | `text-red-600` | `dark:text-red-400` |

> 현재 `globals.css`의 `--background`/`--foreground`(흰색/#171717)는 기본값이다. 대시보드 구현 시 `body`에 `bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100`을 적용해 위 표와 맞춘다.

### 타이포그래피

- 폰트: Geist(`--font-geist-sans`)를 쓴다. 한글은 시스템 폰트로 대체되므로 `font-sans`만 지정한다. (`globals.css`의 `body { font-family: Arial… }`는 `font-sans`로 교체한다.)
- 크기·굵기:

| 요소 | 클래스 |
|---|---|
| 앱 이름(헤더) | `text-lg font-semibold tracking-tight` |
| 카드 제목 | `text-lg font-semibold leading-snug tracking-tight` |
| 카드 요약 | `text-sm leading-relaxed` |
| 메타(출처·발행일) | `text-xs` |
| 카테고리 칩 | `text-sm font-medium` |

### 간격·모양

- 페이지 컨테이너: `mx-auto w-full max-w-6xl px-4 sm:px-6`
- 섹션 간격: `space-y-6`, 카드 내부 패딩 `p-5 sm:p-6`
- 모서리: 카드 `rounded-xl`, 버튼 `rounded-lg`, 칩·뱃지 `rounded-full`
- 테두리: 모두 `border` 1px. 카드 hover 시 `hover:border-indigo-300 dark:hover:border-indigo-500/50`(3.3절).

## 3. 화면 구성 (대시보드)

```
┌──────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                  [뉴스 가져오기] (👤)  │  헤더
├──────────────────────────────────────────────────────┤
│ [전체] [모델/제품] [투자/기업] [규제/정책] [연구]      │  카테고리 바
│ [기타] [미분류] [+ 카테고리 추가]                      │
├──────────────────────────────────────────────────────┤
│ ┌────────────┐ ┌────────────┐ ┌────────────┐         │
│ │ 뉴스 카드   │ │ 뉴스 카드   │ │ 뉴스 카드   │         │  카드 그리드
│ └────────────┘ └────────────┘ └────────────┘         │
└──────────────────────────────────────────────────────┘
```

위에서 아래로 헤더 → 카테고리 바 → 카드 그리드 순서다.

### 3.1 헤더

- 상단 고정: `sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80`
- 내부: `flex h-14 items-center justify-between`
- 좌측: 앱 이름 "AI 뉴스 수집기"
- 우측: **뉴스 가져오기** 주요 버튼 + Clerk `UserButton`

### 3.1.1 키워드 검색 (카테고리 바 줄의 오른쪽 끝)

- `src/components/search-form.tsx`. 입력창 + `검색` 주요 버튼. 입력 후 버튼 클릭 또는 Enter로 실행한다(`next/form` GET 폼, `role="search"`).
- 위치: `sm` 이상은 카테고리 칩과 같은 줄 오른쪽 끝(`sm:w-72`), 모바일은 카테고리 바 위 전체 폭.
- 주소는 `/dashboard?q=키워드`, 카테고리·페이지와 함께면 `?category=3&q=키워드&page=2`. 검색하면 1페이지로 돌아가고, 카테고리를 바꿔도 검색어는 유지된다.
- 제목·요약의 한국어/영어 원문에서 대소문자 구분 없이 부분 일치로 찾는다. 앞뒤 공백은 무시하고 최대 100자.
- 결과가 없으면 "'키워드' 검색 결과가 없어요"와 `검색 초기화` 링크를 보여 준다. 칩의 기사 수는 검색과 무관한 전체 개수다.

### 3.2 카테고리 바 (카드 목록 바로 위)

- 순서: `전체` → 사용자 카테고리들 → `미분류` → **`+ 카테고리 추가` 버튼(항상 맨 끝)**
- **모바일(`sm` 미만):** 한 줄 가로 스크롤. 컨테이너가 화면 가장자리까지 닿도록 `-mx-4 px-4 overflow-x-auto`, 스크롤바는 숨기고 칩은 `shrink-0 whitespace-nowrap`. 선택된 칩이 화면 밖이면 보이는 위치로 스크롤한다. `+ 카테고리 추가`는 스크롤 맨 끝에 있다.
- **`sm` 이상:** 줄바꿈 (`sm:flex-wrap sm:overflow-visible`).
- **칩을 누르면** 이동이 끝나기 전에도 바로 선택된 모양이 되고(`useLinkStatus`), 카드 목록은 `opacity-50`으로 흐려진다.
- 기사가 0건이면 `전체` 칩을 숨기고, `미분류`는 0건이면 선택된 때만 보인다.
- 터치 대상: 모바일에서 칩 높이는 최소 44px(`min-h-11`), `sm` 이상은 기본 높이.
- 칩 기본: `rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800`
- 칩 선택됨: `border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-600 dark:border-indigo-500 dark:bg-indigo-500` + `aria-pressed="true"`
- 칩 오른쪽에 기사 수를 표시할 수 있다: `ml-1.5 text-xs opacity-70`
- **카테고리 추가 버튼:** 칩과 같은 크기의 점선 테두리 버튼으로 구분한다.
  - `inline-flex items-center gap-1 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-600 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-indigo-400 dark:hover:text-indigo-400`
  - 라벨은 `+ 카테고리 추가`(플러스 아이콘 + 텍스트).
  - 클릭 시 칩 자리에서 인라인 입력창(이름 입력 + 확인/취소)이 열린다. 입력창은 칩과 같은 높이(`h-8`)를 쓴다. Enter 확인, Esc 취소.
- 이름 수정·삭제(PRD 6.5): 사용자 카테고리 칩 hover 시 보이는 작은 편집 아이콘 → 이름 수정/삭제 메뉴. 삭제는 확인 창을 거치며, "이 카테고리의 기사는 미분류로 표시됩니다"를 안내한다.

### 3.3 뉴스 카드

카드는 한 기사를 나타낸다. 표시 항목은 PRD 6.3 기준이다. 위계는 제목 > 요약 > 메타(출처·시간)다.

```
┌───────────────────────────────────┐
│ [카테고리 뱃지]              2일 전 │
│ 한국어 제목 (최대 2줄, 큰 글씨)      │
│ 한국어 요약 (최대 3줄)              │
│ ─────────────────────────────── │
│ TechCrunch                [✓ 저장됨] │
│ 원문 보기 ↗              [뉴스 저장] │
└───────────────────────────────────┘
```

- 컨테이너(`group`): `group relative overflow-hidden flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 transition duration-200 ease-out dark:border-zinc-800 dark:bg-zinc-900`
- **hover:** 테두리가 카테고리 색으로(예: `hover:border-indigo-300 dark:hover:border-indigo-500/50`), 약한 그림자(`hover:shadow-lg hover:shadow-zinc-900/5`), 살짝 떠오름(`motion-safe:hover:-translate-y-0.5`). 제목도 카테고리 색으로, `↗`는 오른쪽 위로 2px 이동. 움직임은 `motion-safe`로만 적용해 모션 줄이기 설정을 존중한다.
- 상단 줄: 카테고리 뱃지(좌), 상대 시간(우, `text-xs text-zinc-500 dark:text-zinc-400`). `<time dateTime>`과 `title`에 정확한 날짜를 둔다.
- **카테고리 색:** `src/lib/category-colors.ts`의 `categoryTone()`이 카드 상단 4px 띠, 뱃지, hover 테두리, hover 제목 색을 한 세트로 정한다. 기본 카테고리는 고정 — 모델/제품 indigo, 투자/기업 emerald, 규제/정책 amber, 연구 violet, 기타 sky. 사용자가 만든 카테고리는 이름 해시로 rose·teal·sky·violet·emerald·amber 중 고르고, 미분류는 zinc다.
- 카테고리 뱃지: `rounded-full px-2.5 py-0.5 text-xs font-medium` + 색 세트(예: `bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300`).
- 제목: `mt-4 line-clamp-2 wrap-break-word text-lg font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50`
- 요약: `mt-2.5 line-clamp-3 wrap-break-word text-sm leading-relaxed text-zinc-600 dark:text-zinc-400`
- 하단 줄: `mt-auto pt-3 sm:pt-4`, 위에 `border-t border-zinc-100 dark:border-zinc-800`. 왼쪽에 출처(`text-xs font-medium text-zinc-700 dark:text-zinc-300`)와 그 아래 원문 보기 링크, 오른쪽에 저장 버튼.
  - 원문 보기: 텍스트 링크(모바일 `min-h-10`). `text-sm font-medium text-zinc-600 hover:text-indigo-600`, `target="_blank" rel="noopener noreferrer"`
  - 뉴스 저장: 보조 버튼(아래 4절, 모바일 `h-10`). 저장 완료 후에는 `✓ 저장됨`(indigo 톤, 비활성)으로 바뀐다.

### 3.4 카드 그리드

- `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3`
- 카드 높이는 행 안에서 같게 맞춘다(`h-full`).
- **한 페이지에 카드 9개**(데스크톱 3×3). 주소는 `/dashboard?page=2`, 카테고리와 함께면 `/dashboard?category=3&page=2`. 카테고리를 바꾸면 1페이지로 돌아간다.

### 3.5 페이지 이동

- 카드 목록 아래 가운데에 놓는다: `flex items-center justify-center gap-2 pt-2`. 기사가 9개 이하(1페이지)면 보이지 않는다.
- `처음` `이전` 번호들 `다음` `끝` 순서. 예) 100페이지 중 50페이지: `[처음] [이전] 1 … 48 49 [50] 51 52 … 100 [다음] [끝]`
- 번호 규칙: 첫 페이지와 마지막 페이지는 항상 보이고, 현재 페이지 앞뒤로 2개씩 보인다. 그 번호들이 첫/마지막 페이지와 이어지지 않으면 사이에 `…`를 넣고, 이어지면 `…`를 넣지 않는다(예: 3페이지 → `1 2 [3] 4 5 … 100`). 현재 페이지는 강조색(`bg-indigo-600 text-white`, `aria-current="page"`).
- 1페이지에서는 `처음`/`이전`, 마지막 페이지에서는 `다음`/`끝`을 비활성(회색, `aria-disabled`) 표시로 둔다.
- **모바일(`sm` 미만):** 번호 대신 `2 / 5`만 보여 주고(`처음 이전 2 / 5 다음 끝`), 버튼 높이는 44px.
- 이동 중에는 누른 버튼이 바로 강조되고 카드 목록이 흐려진다(카테고리 칩과 같은 방식). 범위를 넘은 페이지 번호나 잘못된 값은 가까운 유효한 페이지로 되돌린다.

## 4. 컴포넌트 스타일

### 버튼

| 종류 | 용도 | 클래스 |
|---|---|---|
| 주요 | 뉴스 가져오기 | `inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 sm:px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400` |
| 보조 | 뉴스 저장, 입력창 취소 | `inline-flex h-10 sm:h-8 items-center rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800` |
| 위험 | 카테고리 삭제 확인 | `bg-red-600 text-white hover:bg-red-700` (주요 버튼과 같은 모양) |

- 모바일 터치 대상은 최소 40~44px로 한다 (`h-10`, `min-h-11`). `sm` 이상에서만 작게 줄인다.
- 모든 버튼에 포커스 링: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`
- 진행 중인 버튼(가져오기, 저장)은 `disabled`와 함께 라벨을 "가져오는 중…", "저장 중…"으로 바꾸고 작은 스피너(`animate-spin`)를 붙인다.

### 입력창 (카테고리 이름)

`h-8 rounded-full border border-zinc-300 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-900`

### 알림(토스트)

- 가져오기 결과("12건 추가, 2건 실패")와 오류는 화면 하단 중앙 토스트 또는 카드 목록 위 배너로 보여준다.
- 일부 실패는 경고 톤, 전체 실패는 오류 톤(`text-red-600`)이다. 일부가 실패해도 성공분은 정상 표시한다(PRD 8).

## 5. 상태별 화면

- **비로그인:** 대시보드는 렌더하지 않고 Clerk 로그인 모달만 연다(`sign-in-modal.tsx`). 별도 화면 없음.
- **빈 상태(기사 없음):** 카드 영역 중앙에 아이콘, 제목 "아직 가져온 뉴스가 없어요", 한 줄 설명, 주요 버튼 "뉴스 가져오기". 박스는 `rounded-xl border border-dashed border-zinc-300 px-6 py-16 text-center`. 이때 카테고리 바에는 `전체`/`미분류` 칩을 두지 않는다.
- **필터 결과 없음:** "이 카테고리에는 뉴스가 없어요"와 `전체 보기` 링크(보조 버튼 스타일)를 보여준다. 가져오기 버튼은 두지 않는다.
- **잘못된/삭제된 카테고리 주소:** `/dashboard`(전체)로 되돌린다.
- **로딩(페이지):** 실제 화면과 같은 구조의 스켈레톤을 쓴다 — 헤더(앱 이름은 실제 글자), 칩 6개, 카드 9개(뱃지·제목 2줄·요약 3줄·하단 줄 모양). 레이아웃이 튀지 않아야 한다. 컨테이너에 `role="status" aria-busy="true"`와 `sr-only` "뉴스를 불러오는 중…"을 둔다.
- **가져오기 결과 알림:** `뉴스 가져오기` 완료 시 화면 하단 중앙에 토스트(`fixed inset-x-4 bottom-6 mx-auto max-w-md rounded-xl border px-4 py-3 shadow-lg`, `role="status"`, 닫기 버튼)를 보여준다. 성공은 중립색(4초 후 사라짐), 일부 피드 실패는 amber 경고("새 기사 N건을 가져왔어요. TechCrunch AI(HTTP 403)는 불러오지 못했어요."), 전체 실패·저장 실패는 red 오류(`role="alert"`)이며 경고·오류는 8초간 유지한다. 새 기사가 없으면 "새로 가져올 기사가 없어요."
- **번역 대기 카드:** `title_ko`/`summary_ko`가 없는 기사는 영어 제목·요약을 그대로 보여주고, 요약 아래에 `text-xs text-zinc-500`로 "번역 대기 · 영어 원문"을 표시한다. 카테고리 뱃지는 "미분류".
- **로딩(가져오는 중):** 헤더 버튼을 비활성화하고 스피너를 보여준다. 카드 목록은 유지하되 `animate-pulse opacity-60`로 깜빡여 진행 중임을 알리고(헤더 버튼의 `data-importing`을 페이지 루트 `group/page`가 `has-[]`로 감지), 새 항목이 도착하면 맨 앞에 추가한다. 가져오는 중에는 버튼이 비활성화되고 라벨이 "가져오는 중…"으로 바뀌며 스피너(`animate-spin`)가 붙는다. 스켈레톤 색은 `animate-pulse bg-zinc-200 dark:bg-zinc-800`.
- **오류:** 기술적 메시지는 노출하지 않는다. 가져오기 실패는 알림 영역에 한국어로 안내한다. 대시보드 조회 자체가 실패하면 `error.tsx`가 "뉴스를 불러오지 못했어요"와 `다시 시도` 버튼(`retry`)을 보여준다.

## 6. 접근성

- 텍스트 대비는 WCAG AA(4.5:1) 이상을 지킨다. `text-zinc-500`은 12px 메타에만 쓰고 본문에는 쓰지 않는다.
- 카테고리 바는 `role="toolbar"` 또는 버튼 그룹으로 만들고, 선택 칩에 `aria-pressed`를 둔다.
- 아이콘만 있는 버튼은 `aria-label`을 반드시 단다(예: "카테고리 이름 수정").
- 키보드만으로 모든 동작이 가능해야 한다. 포커스 표시를 제거하지 않는다.
- 외부 링크는 새 탭으로 열린다는 점을 `sr-only` 텍스트("새 탭에서 열림")로 알린다.

## 7. 반응형

| 구간 | 열 수 | 비고 |
|---|---|---|
| 기본(<640px) | 1 | 헤더 버튼은 짧은 라벨("가져오기"), 카테고리 바는 가로 스크롤, 터치 대상 40~44px |
| `sm`(≥640px) | 2 | |
| `lg`(≥1024px) | 3 | 컨테이너 최대 폭 `max-w-6xl` |

## 8. 구현 메모

- 서버 컴포넌트에서 `auth()`로 userId를 확인한 뒤 데이터를 가져오고, 필터 선택·카테고리 입력창처럼 상호작용이 필요한 부분만 클라이언트 컴포넌트로 분리한다.
- 컴포넌트 위치 제안: `src/components/` 아래 `app-header.tsx`, `category-bar.tsx`, `news-card.tsx`, `pagination.tsx`.
- 이 문서의 클래스 값은 출발점이다. 구현하면서 바뀌면 이 문서를 같이 갱신한다.
