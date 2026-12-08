# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·카테고리 분류해 카드로 보여주는 개인용 웹앱입니다. 마음에 드는 뉴스는 노션에 저장할 수 있습니다.

## 주요 기능

- **뉴스 가져오기:** 버튼을 누를 때만 TechCrunch AI, The Verge AI RSS를 수집합니다. 기사 URL 기준으로 중복을 제거하고 최근 24시간 기사만 저장합니다.
- **번역·요약·분류:** 새 기사마다 Claude(`claude-haiku-5-5`)가 제목 번역, 한국어 요약, 카테고리 분류를 한 번에 처리합니다.
- **카드 목록:** 한국어 제목·요약, 출처, 발행일, 카테고리 뱃지, 원문 링크를 최신순으로 보여줍니다.
- **노션 저장:** 카드의 버튼으로 기사를 노션 데이터베이스에 저장합니다.
- **로그인:** Clerk 모달 로그인. 단일 사용자 앱이지만 모든 데이터는 `userId`로 분리합니다.

카테고리 추가·수정·삭제와 카테고리 필터는 아직 구현되지 않았습니다. 기본 카테고리 5개(모델/제품, 투자/기업, 규제/정책, 연구, 기타)는 자동 생성됩니다. 전체 요구사항과 구현 단계는 [PRD.md](PRD.md)를 참고하세요.

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| 인증 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| AI | Anthropic Claude API |
| RSS 파싱 | fast-xml-parser |
| 노션 | Notion 공식 API |

## 시작하기

### 1. 설치

```bash
npm install
```

### 2. 환경변수

`.env.example`을 `.env.local`로 복사하고 값을 채웁니다.

| 변수 | 설명 |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk 공개 키 |
| `CLERK_SECRET_KEY` | Clerk 비밀 키 |
| `DATABASE_URL` | Neon Postgres 연결 문자열 |
| `ANTHROPIC_API_KEY` | Claude API 키 |
| `NOTION_API_TOKEN` | 노션 Integration 토큰 |
| `NOTION_DATABASE_ID` | 기사를 저장할 노션 데이터베이스 ID |

비밀 키는 서버 코드에서만 사용합니다.

### 3. 데이터베이스 마이그레이션

```bash
npm run db:migrate
```

### 4. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에 접속하면 로그인 모달이 열립니다.

## 스크립트

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | 타입 체크 |
| `npm run db:generate` | 스키마 변경으로 마이그레이션 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:studio` | Drizzle Studio |

## 프로젝트 구조

```
src/
├── app/            # 페이지, 대시보드, 서버 액션 (importNews, saveToNotion)
├── components/     # UI 컴포넌트
├── db/             # Drizzle 스키마
├── lib/
│   ├── ai/         # Claude 번역·요약·분류
│   ├── rss/        # RSS 피드 설정·파싱·수집
│   ├── categories.ts
│   └── notion.ts
└── proxy.ts        # Clerk 미들웨어 (Next 16의 middleware 대체)
drizzle/            # 마이그레이션 SQL
```

## 사용한 플러그인

- **Frontend Design**: UI 디자인 품질 향상
- **commit-commands**: 깃 워크플로 자동화

## 문서

- [PRD.md](PRD.md): 요구사항과 구현 단계
- [ui.md](ui.md): UI 가이드 (레이아웃, 색상·타이포그래피, 접근성)
- [CLAUDE.md](CLAUDE.md): 아키텍처와 개발 규칙
