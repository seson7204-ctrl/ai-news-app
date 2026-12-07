# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·카테고리 분류해 카드로 보여주는 개인용 웹 앱입니다. 마음에 드는 뉴스는 버튼 한 번으로 Notion 데이터베이스에 저장할 수 있습니다.

## 주요 기능

- **뉴스 가져오기**: 버튼을 누를 때만 수집합니다(자동 수집 없음). 아래 두 RSS 피드에서 최근 기사를 가져오고, 이미 저장된 URL은 건너뜁니다.
  - TechCrunch AI
  - The Verge AI
- **번역·요약·분류**: 새 기사마다 Claude를 한 번 호출해 한국어 제목, 한국어 요약, 카테고리를 한꺼번에 만듭니다. RSS의 제목과 요약만 보내며 기사 전문은 쓰지 않습니다.
- **뉴스 카드**: 최신순으로 정렬하고, 한 페이지에 9개씩 보여주며 페이지 이동을 지원합니다.
- **카테고리**: 전체 보기와 카테고리별 필터가 있고, 카테고리를 언제든지 추가·수정·삭제할 수 있습니다. 삭제한 카테고리의 기사는 미분류가 됩니다.
- **뉴스 저장**: 카드의 '뉴스 저장' 버튼을 누르면 Notion 'AI 뉴스 북마크' 데이터베이스에 저장하고, 버튼이 Notion 페이지로 연결되는 '✓ 저장됨'으로 바뀝니다. 같은 기사는 다시 저장되지 않습니다.
- **로그인**: Clerk로 로그인하며, 로그인하지 않으면 홈 화면으로 돌려보냅니다.

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript |
| 스타일 | Tailwind CSS v4 |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역·요약·분류 | Anthropic Claude API (기본 모델 `claude-haiku-5-5`) |
| RSS 파싱 | rss-parser |
| 저장 | Notion REST API |

## 시작하기

### 1. 설치

```bash
npm install
```

### 2. 환경 변수

프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 채웁니다. 이 파일은 비밀 값이 들어 있으므로 커밋하지 않습니다.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon PostgreSQL
NEON_DATABASE_URL=

# Claude API
ANTHROPIC_API_KEY=
# ANTHROPIC_MODEL=claude-haiku-5-5   # 선택: 모델을 바꾸고 싶을 때

# Notion
NOTION_API_KEY=
NOTION_DATABASE_ID=
```

모든 키는 서버에서만 읽으며 클라이언트에 노출되지 않습니다.

### 3. Notion 데이터베이스 준비

1. Notion에서 [Integration](https://www.notion.so/profile/integrations)을 만들고 토큰을 `NOTION_API_KEY`에 넣습니다.
2. 저장할 데이터베이스를 열고 `⋯` → **연결(Connections)** 에서 그 Integration을 추가합니다. 연결하지 않으면 저장이 실패합니다.
3. 데이터베이스 주소의 ID를 `NOTION_DATABASE_ID`에 넣습니다.
4. 데이터베이스에는 다음 속성이 있어야 합니다.

| 속성 | 유형 |
| --- | --- |
| 기사 제목 | 제목 |
| 링크 | URL |
| 요약 | 텍스트 |
| 출처 | 텍스트 |
| 카테고리 | 텍스트 |
| 발행일 | 날짜 |
| 읽기 상태 | 선택 (`읽을 예정`, `읽음` 옵션) |
| 메모 | 텍스트 (한국어 제목이 있으면 영어 원제를 넣습니다) |

### 4. 실행

```bash
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
npm run lint    # ESLint
```

## 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx                  # 홈(로그인 안내, 뉴스 가져오기)
│   └── dashboard/
│       ├── page.tsx              # 뉴스 카드 목록
│       ├── actions.ts            # 뉴스 가져오기 서버 액션
│       ├── category-actions.ts   # 카테고리 추가·수정·삭제
│       └── notion-actions.ts     # Notion 저장 서버 액션
├── components/                   # 카드, 카테고리 바, 페이지 이동, 버튼 등
├── db/                           # Drizzle 스키마와 연결
├── lib/
│   ├── rss/                      # 피드 목록, 수집, 중복 제거
│   ├── ai/                       # Claude 번역·요약·분류
│   └── notion/                   # Notion 페이지 생성
└── proxy.ts                      # Clerk 라우트 보호
```

## 데이터베이스 주의사항

`src/db/schema.ts`는 Neon 프로젝트의 **실제 테이블 구조**를 그대로 옮긴 것입니다. DB에 적용된 마이그레이션 이력과 `drizzle/` 폴더의 파일이 서로 다르므로, 이 DB에는 `db:generate`, `db:migrate`, `db:push`를 실행하지 마세요.

## 문서

- [`PRD.md`](./PRD.md): 제품 요구사항과 미결정 사항
- [`ui.md`](./ui.md): UI 스타일 가이드(색상, 타이포그래피, 카드, 상태 화면)
- [`CLAUDE.md`](./CLAUDE.md): Claude Code 작업 지침

## 사용한 플러그인

- Frontend Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화
