# UI 가이드 — AI 뉴스 수집기

해외 AI 뉴스를 한국어 카드로 보여주는 대시보드의 UI 가이드입니다. 스타일링은 **Tailwind CSS v4** 유틸리티 클래스로만 작성하고, 별도 CSS 파일은 만들지 않습니다. 아래 값은 현재 코드(`globals.css`, `page.tsx`, `article-card.tsx`)와 맞춰져 있습니다.

## 1. 디자인 원칙

- **깔끔함**: 장식을 줄이고 여백과 얇은 테두리로 영역을 나눕니다. 카드가 아닌 영역의 그림자는 `shadow-sm`을 기본으로 합니다. 뉴스 카드의 그림자는 6장을 따릅니다.
- **읽기 편함**: 본문은 `leading-7` 이상의 줄 간격을 쓰고 대비를 충분히 줍니다. 한 줄이 너무 길어지지 않도록 콘텐츠 폭은 `max-w-5xl`로 제한합니다.
- **한 가지 강조색**: 에메랄드 하나만 강조색으로 씁니다. 상태 표시(오류 등)에만 다른 색을 씁니다.
- **한국어 우선**: 한국어 제목과 요약이 시각적으로 가장 눈에 띄어야 합니다. 영어 원제는 보조 정보로 취급합니다.

## 2. 색상

모든 색은 Tailwind 기본 팔레트를 씁니다. 임의 hex 값은 쓰지 않습니다. **뉴스 카드 안의 글자**는 읽기 대비를 위해 중립색(slate)을 쓰고, 에메랄드는 카테고리·링크·hover에만 씁니다(6장). 아래 표는 카드 밖의 영역에 적용합니다.

| 용도 | 클래스 |
| --- | --- |
| 페이지 배경 | `bg-emerald-50/50` (`body`는 `--background: #f3faf6`) |
| 카드·헤더 표면 | `bg-white` |
| 기본 테두리 | `border-emerald-100` |
| 구분선(카드 내부) | `border-emerald-50` |
| 제목 텍스트 | `text-emerald-950` |
| 본문 텍스트 | `text-emerald-950/80` |
| 보조 텍스트 | `text-emerald-900/60` |
| 흐린 텍스트(영어 원제) | `text-emerald-900/50` |
| 강조·링크 | `text-emerald-700`, hover `text-emerald-900` |
| 주요 버튼 | `bg-emerald-700 text-white`, hover `bg-emerald-800` |
| 오류 | `bg-red-50 text-red-700 border-red-100` |

## 3. 타이포그래피

폰트는 `Noto Sans KR`(`font-sans`)이고, 코드나 숫자는 `font-mono`입니다.

| 요소 | 클래스 |
| --- | --- |
| 페이지 제목 | `text-2xl font-bold tracking-tight text-emerald-950` |
| 페이지 설명 | `mt-1.5 text-sm text-emerald-900/60` |
| 카드 제목(한국어) | `text-lg font-bold leading-normal tracking-tight text-slate-950 break-keep wrap-break-word` |
| 카드 원제(영어) | `line-clamp-2 text-[13px] leading-5 text-slate-500`, `lang="en"` |
| 카드 요약 | `text-[15px] leading-7 text-slate-700 break-keep wrap-break-word` |
| 카드 출처 | `text-xs font-semibold text-slate-900` |
| 카드 날짜 | `text-xs tabular-nums text-slate-500` |

- 한국어 문장에는 `break-keep`을 붙여 단어 중간에서 줄이 바뀌지 않게 합니다.

## 4. 레이아웃

```
┌──────────────────────────────────────────────┐
│ 헤더 (sticky)   ● AI 뉴스 수집기       [User] │
├──────────────────────────────────────────────┤
│  오늘의 AI 뉴스                [뉴스 가져오기] │
│  해외 AI 소식을 …                              │
│                                              │
│  [전체] [모델/연구] [기업/투자] … [＋ 추가]    │  ← 카테고리 바
│                                              │
│  ┌────────────┐  ┌────────────┐              │
│  │ 뉴스 카드   │  │ 뉴스 카드   │              │
│  └────────────┘  └────────────┘              │
└──────────────────────────────────────────────┘
```

- **페이지 컨테이너**: `mx-auto w-full max-w-5xl px-6 py-10`
- **헤더**: `sticky top-0 z-10 border-b border-emerald-100 bg-white/90 backdrop-blur`. 안쪽은 `max-w-5xl`로 맞추고, 왼쪽에 로고(앱 이름), 오른쪽에 `UserButton`을 둡니다.
- **로고**: 앱 이름 `AI 뉴스 수집기` 앞에 `size-2.5 rounded-full bg-emerald-500` 점을 붙입니다.
- **제목 영역**: 왼쪽에 제목과 설명을 두고 오른쪽에 '뉴스 가져오기' 버튼을 둡니다. `flex items-end justify-between gap-4`로 배치하며, 좁은 화면에서는 `flex-col items-start`로 쌓습니다.
- **총 뉴스 개수 배지**: 제목 `오늘의 AI 뉴스` 오른쪽에 둡니다(`src/components/news-count-badge.tsx`). DB에 저장된 전체 기사 수를 `총 20개 뉴스`로 보여주며, 카테고리·검색 필터와 상관없이 전체 개수입니다. 제목과 배지는 `flex flex-wrap items-center gap-3`로 묶습니다.
  - 클래스: `rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800`. 숫자는 `font-mono`로 씁니다.
  - 불러오는 중에는 `h-7 w-24 animate-pulse rounded-full bg-emerald-100` 스켈레톤을, DB 조회에 실패하면 배지를 숨깁니다(목록 영역이 오류를 보여줍니다).
- **섹션 간격**: 제목 영역 → 카테고리 바 → 카드 목록 순서이고, 사이 간격은 `mb-6`~`mb-8`입니다.
- **앱 푸터**: 모든 화면 맨 아래에 둡니다(`src/components/footer.tsx`, 루트 `layout.tsx`에서 렌더링). 내용이 짧아도 화면 바닥에 붙습니다(`body`가 `flex flex-col`, `main`이 `flex-1`).
  - 클래스: `border-t border-emerald-100 bg-white`, 안쪽은 `mx-auto max-w-5xl px-6 py-6 text-center text-xs text-emerald-900/60`.
  - 문구: `Copyright 2026 AI 뉴스 수집기. Powered by Claude.`

## 5. 카테고리 바

뉴스 카드 목록 **바로 위**에 가로로 나열합니다. 순서는 `전체` → 각 카테고리 → **맨 끝에 `＋ 카테고리 추가` 버튼**입니다.

### 컨테이너

```tsx
<nav aria-label="카테고리" className="mb-6 flex flex-wrap items-center gap-2">
  {/* 전체, 카테고리 칩들, 추가 버튼 */}
</nav>
```

- 칩이 많아지면 줄바꿈(`flex-wrap`)하고, 가로 스크롤은 쓰지 않습니다.

### 카테고리 칩

| 상태 | 클래스 |
| --- | --- |
| 기본 | `rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-50` |
| 선택됨 | `rounded-full border border-emerald-700 bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white` |

- 선택된 칩에는 `aria-current="true"`를 붙입니다.
- `전체`는 항상 첫 번째 칩이고 삭제하거나 이름을 바꿀 수 없습니다.
- 카테고리 이름 옆에 기사 개수를 보여줄 때는 `ml-1.5 text-xs opacity-70`로 씁니다.

### 카테고리 추가 버튼

칩과 같은 크기이지만 **점선 테두리**로 구분해서 "항목이 아니라 동작"임을 드러냅니다. 반드시 목록의 마지막에 둡니다.

```tsx
<button
  type="button"
  className="rounded-full border border-dashed border-emerald-300 px-4 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50"
>
  ＋ 카테고리 추가
</button>
```

- 클릭하면 같은 자리에서 입력창으로 바뀌는 인라인 방식을 기본으로 합니다.
  - 입력창: `rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200`
  - `Enter`는 저장, `Esc`는 취소입니다.
- 수정·삭제는 칩에 hover하거나 포커스할 때 나타나는 작은 아이콘 버튼으로 둡니다. 삭제하기 전에는 확인 단계를 거치고, 삭제하면 그 카테고리의 기사는 `기타`로 이동한다는 문구를 보여줍니다.

### 검색 바

카테고리 바와 **같은 줄의 오른쪽 끝**에 둡니다(`src/components/search-bar.tsx`). 좁은 화면(`md` 미만)에서는 카테고리 바 아래로 쌓입니다. `검색` 버튼을 누르거나 `Enter`를 치면 `/dashboard?q=키워드`로 이동합니다.

- 입력창: 카테고리 추가 입력창과 같은 클래스(`rounded-full border border-emerald-300 … focus:ring-emerald-200`), `md` 이상에서는 `w-56`.
- `검색` 버튼: 선택된 칩과 같은 색(`rounded-full border border-emerald-700 bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800`).
- 검색어가 있을 때만 `초기화` 링크(기본 칩 스타일)를 보여줍니다.
- 검색어는 카테고리 선택·페이지 이동 링크에도 유지됩니다. 검색 결과가 없으면 빈 목록 박스에 "‘키워드’에 해당하는 뉴스가 없습니다."를 씁니다.

## 6. 뉴스 카드

현재 `src/components/article-card.tsx` 구현이 기준입니다.

읽는 순서는 `분류·출처·날짜 → 한국어 제목 → 영어 원제 → 요약 → 동작`입니다.

- **컨테이너**: `group relative flex flex-col rounded-xl border border-emerald-900/10 bg-white p-6`
- **상단 메타 줄**: `카테고리 태그 · 출처 · 날짜` 순서이며, 구분 점 없이 간격과 굵기로 구분합니다(`flex flex-wrap items-center gap-x-2.5 gap-y-1 pr-9`).
  - 카테고리 태그: `rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800`
  - 날짜: 한국어 형식(예: `2026년 12월 3일`), 시간대는 `Asia/Seoul`입니다.
- **제목**: 한국어 제목 아래에 영어 원제(최대 2줄)를 둡니다. 제목이 원문 링크(새 탭, `rel="noopener noreferrer"`)이며, `after:absolute after:inset-0`으로 **카드 전체가 클릭 영역**이 됩니다. 카드 안의 다른 버튼·링크는 `relative z-10`으로 그 위에 둡니다.
- **요약**: 남는 높이를 채웁니다(`flex-1`). 이렇게 하면 같은 줄의 카드 하단이 정렬됩니다. 요약은 자르지 않습니다.
- **푸터**: `border-t border-slate-100 pt-4`. 왼쪽에 `원문 보기 ↗`(제목 링크를 안내하는 표시, `aria-hidden`), 오른쪽에 Notion 저장 상태를 둡니다.
  - 저장 전: `뉴스 저장` 버튼(저장 중에는 `저장 중…`, 비활성화) — `h-9 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800`
  - 저장 후: `✓ 저장됨`(Notion 페이지 링크) — `inline-flex h-9 items-center rounded-lg bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100`
- **hover**: 카드가 살짝 뜨고 테두리·그림자·제목색이 함께 바뀝니다.
  - 카드: `transition duration-200 ease-out hover:-translate-y-0.5 hover:border-emerald-600/40 hover:shadow-lg hover:shadow-emerald-900/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0`
  - 제목: `group-hover:text-emerald-800`, 화살표: `group-hover:translate-x-0.5 group-hover:-translate-y-0.5`
- **키보드 포커스**: 제목 링크에 포커스하면 카드 전체에 외곽선을 보여줍니다(`focus-visible:after:outline-2 focus-visible:after:outline-emerald-600`).
- **삭제 버튼**: 카드 오른쪽 상단(`absolute right-3 top-3 z-10`)의 `×` 아이콘 버튼입니다(`src/components/delete-news-button.tsx`). `size-9 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700`, `aria-label="뉴스 삭제"`. 누르면 DB에서 기사를 삭제하고 카드가 사라집니다. 삭제 중에는 `…`로 바뀌고 비활성화되며, 실패하면 버튼 아래에 오류 문구를 보여줍니다.

### 카드 목록 그리드

```tsx
<div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">…</div>
```

- 모바일은 1열, `md`(768px) 이상은 2열, `lg`(1024px) 이상은 3열입니다.
- 카드 순서는 최신순입니다.
- 한 페이지에는 카드를 9개씩 보여줍니다(3열 × 3줄). 9개를 넘으면 목록 아래에 페이지 이동 막대를 둡니다.

### 페이지 이동 막대

```tsx
<nav aria-label="페이지 이동" className="mt-10 flex items-center justify-center gap-1.5">…</nav>
```

- 순서: `처음` → `이전` → 페이지 번호 → `다음` → `끝`. 예: 100페이지 중 50페이지면 `[처음][이전] 1 … 48 49 [50] 51 52 … 100 [다음][끝]`.
- 번호 규칙:
  - 첫 페이지(1)와 마지막 페이지는 항상 보여줍니다.
  - 현재 페이지 앞뒤로 2페이지씩 보여줍니다.
  - 첫·마지막 페이지와 현재 페이지 주변 번호가 이어지지 않으면 그 자리에 `…`를 둡니다. 이어지면 `…`를 두지 않습니다.
- `처음`·`이전`은 1페이지에서, `다음`·`끝`은 마지막 페이지에서 비활성화합니다.
- 번호 버튼 기본: `min-w-9 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-center text-sm font-medium text-emerald-800 hover:bg-emerald-50`
- 현재 페이지: `rounded-full border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white`에 `aria-current="page"`를 붙입니다.
- 비활성화할 때는 링크 대신 `opacity-40`의 `span`으로 표시하고 `aria-disabled="true"`를 붙입니다.
- 주소는 `/dashboard?page=2` 형식이고, 1페이지는 `/dashboard`입니다.

## 7. 버튼

| 종류 | 클래스 |
| --- | --- |
| 주요 | `rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50` |
| 보조 | `rounded-lg border border-emerald-200 bg-white px-5 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50` |
| 칩/알약 | 5장(카테고리 바)과 6장(카드 푸터) 참고 |

- 키보드 포커스를 항상 보이게 합니다. `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600`를 모든 인터랙티브 요소에 붙입니다.
- 작업 중에는 버튼을 `disabled`로 만들고 라벨을 바꿉니다(예: `가져오는 중…`).

## 8. 상태 화면

- **로딩**: 카드 모양의 스켈레톤(`animate-pulse`, `bg-emerald-100` 블록)을 같은 그리드에 보여줍니다. `ArticleListSkeleton`을 재사용합니다. 각 스켈레톤 카드(`ArticleCardSkeleton`)는 실제 카드처럼 배지·제목·원제·요약·푸터 자리를 나눠 보여줍니다. 높이는 `h-80`, 모서리는 카드와 같은 `rounded-xl`이고, 배지·제목 블록은 `bg-emerald-100`, 원제·요약·푸터 같은 보조 블록은 `bg-emerald-50`을 씁니다.
- **뉴스 가져오는 중**: '뉴스 가져오기' 버튼 아래에 `size-4 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700` 스피너와 `새 뉴스를 가져와 번역하는 중입니다…`를 `role="status"`로 보여줍니다.
- **빈 목록**: 점선 테두리 박스를 가운데 정렬로 둡니다. `rounded-2xl border border-dashed border-emerald-200 bg-white/60 p-12 text-center text-sm text-emerald-900/60` 안에 "아직 가져온 뉴스가 없습니다. '뉴스 가져오기'를 눌러보세요."를 씁니다.
- **오류**: `rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700`, `role="alert"`를 붙입니다. 무엇이 실패했는지 한 문장으로 쓰고, 다시 시도할 수 있게 합니다.
- **비로그인**: 가운데 정렬된 카드(`max-w-md`)에 제목, 안내 문구, 로그인 버튼을 둡니다. 현재 `page.tsx`를 따릅니다.

## 9. 반응형

- 모바일을 먼저 설계하고 `sm:`, `md:` 접두사로 넓힙니다.
- 기준: `md` 768px(카드 2열, 제목 영역을 한 줄로), `lg` 1024px(카드 3열).
- 좌우 패딩은 항상 `px-6`입니다. 터치 대상은 최소 높이 36px 이상이고, 칩과 버튼은 `py-1.5` 이상입니다.

## 10. 접근성

- 본문 텍스트의 대비는 WCAG AA(4.5:1) 이상이어야 합니다. 본문에는 `text-emerald-900/50`보다 옅은 색을 쓰지 않습니다. 그 색은 영어 원제 같은 보조 정보용입니다.
- 색만으로 상태를 전달하지 않습니다. 선택된 칩은 `aria-current`를 쓰고, 저장 상태는 `✓` 기호와 글자로 표시합니다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙입니다.
- 외부 링크는 새 탭으로 열리는 것을 "↗"로 표시합니다.

## 11. 구현 시 지킬 점

- 반복되는 UI는 `src/components/`의 컴포넌트로 분리합니다. 카테고리 바는 `category-bar.tsx`를 권장합니다.
- 새 색이나 간격 값이 필요하면 이 문서를 먼저 고친 뒤 코드에 반영합니다.
- 다크 모드는 현재 범위에 없습니다. 도입하려면 따로 결정합니다.
- Next.js 16의 변경 사항이 있으므로, 새 라우트나 컴포넌트를 만들기 전에 `node_modules/next/dist/docs/`를 확인합니다.
