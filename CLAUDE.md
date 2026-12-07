# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

개인용 AI 뉴스 수집기. TechCrunch AI / The Verge AI RSS를 수집하고 Claude API로 한국어 번역·요약·카테고리 분류 후 카드로 보여주며, 노션에 저장할 수 있다. 요구사항과 구현 단계(1~7)는 `PRD.md`가 기준이다. 현재 구현된 것은 Next.js + Clerk, Drizzle/Neon 스키마, 대시보드 카드 목록, RSS 수집, Claude 번역·요약·분류(기본 카테고리 자동 생성)다. Notion 저장(`src/lib/notion.ts`, 서버 액션 `saveToNotion`)이 있고 카테고리 CRUD는 아직 없다.

## Commands

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run lint     # eslint
npx tsc --noEmit # 타입 체크
```

테스트 러너는 아직 없다.

## 커스텀 명령

- `/news-workflow <브랜치-이름>` (`.claude/commands/news-workflow.md`): 새 기능 개발 워크플로. main 확인 → 새 브랜치 생성(이름이 없으면 기능을 묻고 영어 소문자-하이픈으로 제안) → 개발 → 사용자가 "완료"/"done"을 입력하면 변경 파일 목록과 커밋 메시지 제안 → 확인 후 커밋·main 병합 → 작업 요약. 새 기능은 이 명령으로 시작한다.

## UI 가이드

화면·컴포넌트를 만들거나 수정하기 전에 `ui.md`를 읽는다. 대시보드 레이아웃, 카테고리 바, 뉴스 카드, 색상·타이포그래피 토큰(Tailwind 클래스), 상태별 화면, 접근성 기준이 정리되어 있다. UI를 바꾸면 `ui.md`도 함께 갱신한다.

## Next.js 16 주의

이 프로젝트는 Next 16.5 / React 19 / Tailwind 4다. 학습 데이터와 다른 부분이 있으므로(`AGENTS.md`) 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 읽는다. 특히:

- `middleware.ts`가 `proxy.ts`로 바뀌었다. Clerk 미들웨어는 `src/proxy.ts`(nodejs 런타임)에 있다.
- 라우트 props 타입은 전역 헬퍼(`LayoutProps<"/">` 등)를 쓴다.

## 아키텍처

- **인증:** Clerk 모달 로그인. `src/proxy.ts`의 `clerkMiddleware`는 `/api`·`/trpc`만 `auth.protect()`로 막고, 페이지는 공개다. 비로그인 접속 시 `src/app/page.tsx`가 `auth()`로 판별해 `src/components/sign-in-modal.tsx`(`clerk.openSignIn()`으로 모달 자동 오픈)만 렌더한다. 별도 `/sign-in` 라우트는 없다. `ClerkProvider`는 `src/app/layout.tsx`에서 앱 전체를 감싼다. 새 페이지도 서버에서 `auth()`로 userId를 확인한다.
- **데이터 격리(PRD 규칙):** 단일 사용자 앱이지만 모든 DB 쿼리는 Clerk `userId`로 제한하고, `articles.url`은 `(userId, url)` unique로 중복을 막는다.
- **카테고리 정책(PRD 6.5):** 기사는 `categoryId`(FK, 삭제 시 set null)로 참조한다. 이름 수정은 기존 기사에 반영되고, 삭제된 카테고리의 기사는 "미분류"로 보이며, 기존 기사는 재분류하지 않는다.
- **RSS 가져오기:** `src/lib/rss/`(`feeds.ts` 피드·상한 설정, `parse.ts` RSS/Atom 정규화, `collect.ts` 조회·24시간 필터·저장)와 서버 액션 `src/app/dashboard/actions.ts`의 `importNews()`. `(userId, url)` unique + `onConflictDoNothing`으로 중복을 막고, 피드별 실패는 결과에 담아 계속 진행한다. 번역 전 기사는 `title_ko`/`summary_ko`가 NULL이며 카드가 영어 원문을 대신 보여준다.
- **AI 처리:** `src/lib/ai/`(`config.ts` 모델·상한·동시성, `client.ts` SDK 클라이언트, `process.ts` 기사 1건 번역·요약·분류, `run.ts` `translatePending()`). `importNews()`가 RSS 저장 뒤 `title_ko IS NULL`인 기사를 최신순 20건까지 동시 4건으로 처리한다. 실패·초과분은 NULL로 남아 다음 가져오기에서 다시 처리된다. 카테고리가 없으면 `src/lib/categories.ts`가 기본 5개를 만든다. 모델은 `claude-haiku-5-5`, 응답은 JSON 스키마(`output_config.format`)로 받고 카테고리는 enum으로 제한한다.
- **가져오기(PRD 6.2/8):** 버튼 클릭 시에만 실행. Claude 호출은 동시 3~5건, 1회 최대 건수 상한, 일부 기사나 한쪽 RSS가 실패해도 계속 진행한다.

## 환경변수

`.env.example` 참고, 값은 `.env.local`에 둔다. Clerk 키(`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`), `DATABASE_URL`, `ANTHROPIC_API_KEY`가 있고, `NOTION_API_TOKEN`, `NOTION_DATABASE_ID`(Notion 저장). 비밀 키는 서버 코드에서만 사용한다.
