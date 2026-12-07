---
description: 새 기능 개발 워크플로 (브랜치 생성 → 개발 → 커밋 → main 병합 → 요약)
argument-hint: <브랜치-이름>
allowed-tools: Bash(git status:*), Bash(git branch:*), Bash(git switch:*), Bash(git checkout:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git merge:*), Bash(git log:*), Bash(git rev-parse:*)
---

# 뉴스 수집기 기능 개발 워크플로

아래 단계를 **순서대로** 실행한다. 각 단계가 끝나기 전에 다음 단계로 넘어가지 않는다.

입력된 브랜치 이름: `$ARGUMENTS`

## 1단계. 현재 상태 확인

1. `git status --short --branch`와 `git branch --show-current`로 현재 브랜치와 작업 트리 상태를 확인한다.
2. 현재 브랜치가 `main`이 아니면:
   - "⚠️ 현재 `<브랜치>` 브랜치입니다. 새 기능 브랜치는 main에서 시작해야 합니다."라고 경고한다.
   - main으로 이동할지 사용자에게 묻는다(AskUserQuestion 사용 가능하면 사용). 승인하면 `git switch main`, 거절하면 워크플로를 중단한다.
   - 커밋되지 않은 변경이 있어 이동이 실패하면 상태를 보여주고 사용자에게 어떻게 할지 묻는다. 임의로 버리거나 stash하지 않는다.
3. main이면 그대로 진행한다. (`.omc/` 같은 untracked 파일은 무시해도 된다.)

## 2단계. 새 브랜치 생성

1. `$ARGUMENTS`가 비어 있지 않으면 그 값을 브랜치 이름으로 사용한다.
2. 비어 있으면:
   - 어떤 기능을 개발할 것인지 사용자에게 묻는다.
   - 답변을 바탕으로 **영어 소문자-하이픈** 형식(예: `category-crud`, `notion-save-retry`)의 이름을 제안하고 확인받는다.
3. 이름 검증: 소문자·숫자·하이픈만 허용한다. 공백이나 대문자가 있으면 형식에 맞게 변환해 확인받는다. 같은 이름의 브랜치가 이미 있으면 알리고 다른 이름을 받는다.
4. `git switch -c <브랜치-이름>`으로 생성하고 이동한다.

## 3단계. 개발 시작 안내

브랜치 생성이 끝나면 다음을 출력한다.

> **이제 개발을 시작하세요!** (브랜치: `<브랜치-이름>`)

그리고 프로젝트 `CLAUDE.md`를 다시 읽고 기술 스택과 컨벤션을 요약해서 알려준다. 최소한 다음을 포함한다.

- 스택: Next.js 16.5 / React 19 / Tailwind 4, Clerk 인증, Drizzle + Neon, Claude API(`claude-haiku-5-5`), Notion 연동
- Next 16 주의: `middleware.ts` 대신 `src/proxy.ts`, 라우트 props는 전역 헬퍼(`LayoutProps<"/">` 등), 코드 작성 전 `node_modules/next/dist/docs/` 확인
- 컨벤션: 모든 DB 쿼리는 Clerk `userId`로 제한, 새 페이지는 서버에서 `auth()` 확인, 비밀 키는 서버 코드에서만 사용
- UI를 만들거나 수정하기 전에 `ui.md`를 읽고, UI를 바꾸면 `ui.md`도 갱신
- 요구사항 기준은 `PRD.md`
- 검증 명령: `npm run lint`, `npx tsc --noEmit`, `npm run build` (테스트 러너 없음)

그 뒤 사용자가 개발을 마치고 **"완료"** 또는 **"done"**을 입력할 때까지 개발 요청을 도우며 기다린다.

## 4단계. 완료 처리 (사용자가 "완료" 또는 "done" 입력 시)

1. `git status --short`와 `git diff --stat`로 변경된 파일 목록을 보여준다.
2. `npm run lint`와 `npx tsc --noEmit`을 실행해 결과를 알린다. 실패하면 커밋하지 말고 사용자에게 알린다.
3. 변경 내용을 바탕으로 커밋 메시지를 제안한다. 프로젝트의 기존 커밋 스타일(`git log --oneline -10`)을 따라 **한국어**로 간결하게 쓴다.
4. 사용자에게 파일 목록과 커밋 메시지를 확인받는다. 수정 요청이 있으면 반영한다.
5. 확인받으면:
   - `.env*`, 비밀 키 등 민감한 파일이 포함되지 않았는지 확인한 뒤 변경 파일을 명시적으로 `git add`한다. (`.omc/`는 제외)
   - `git commit`으로 커밋한다.
   - `git switch main` 후 `git merge --no-ff <브랜치-이름>`으로 main에 병합한다.
6. 병합 중 충돌이 나면 중단하고 충돌 파일을 알린 뒤 사용자에게 어떻게 할지 묻는다.
7. 원격 push와 브랜치 삭제는 하지 않는다. 필요하면 사용자가 요청한다.

## 5단계. 작업 요약

병합이 끝나면 다음을 보여준다.

- 브랜치 이름과 병합 커밋 해시 (`git log --oneline -3`)
- 변경된 파일 목록과 각 파일의 핵심 변경 내용
- 구현한 기능 요약 (2~4줄)
- 검증 결과 (lint / 타입 체크)
- 남은 작업이나 후속 제안이 있으면 간단히
