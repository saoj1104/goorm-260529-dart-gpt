# WallStreet-Insight

KOSPI·상장 기업의 **Open DART** 재무제표를 수집하고, **GPT-4o-mini** Structured Outputs로 비교·평론하는 WSJ(월스트리트저널) 스타일 대시보드입니다.

## 프로젝트 개요

| 항목 | 내용 |
|------|------|
| **프로젝트명** | WallStreet-Insight (월스트리트 인사이트) |
| **목적** | 상장 기업 재무제표 기반 투자 지표 비교 및 AI 정성 분석 |
| **디자인** | WSJ 지면 스타일 — 세리프 타이포, 미색 배경(`#F7F6F0`), 정갈한 데이터 그리드 |
| **데이터** | Open DART API (재무제표) + OpenAI API (구조화된 JSON 분석) |

### 핵심 기능

1. **기업 검색·선택** — 상장 기업명/종목코드 검색, 비교 대상 최대 3개
2. **재무 비교 그리드** — 매출액, 영업이익, 당기순이익, 자산/부채/자본, 부채비율, ROE (억 원 단위)
3. **AI 투자 평론** — 성장성·안정성 비교, 종합 의견, 기업별 ROE·예측 PER (Structured JSON)

### 아키텍처

API 키는 클라이언트에 노출하지 않습니다. Vercel Serverless 또는 Vite 로컬 미들웨어를 경유합니다.

```
[React + Zustand] ──► [/api/corp-search] ──► DART corpCode.xml
                 └──► [/api/compare]     ──► DART fnlttSinglAcnt.json
                                         └──► OpenAI gpt-4o-mini (json_schema)
```

## 기술 스택

- **Frontend:** React 18+ (Hooks), Vite, TypeScript
- **Styling:** Tailwind CSS v4 (WSJ 커스텀 팔레트)
- **State:** Zustand (`useFinanceStore`)
- **Backend:** Vercel Serverless (`api/compare.ts`, `api/corp-search.ts`)
- **Local Dev:** `vite-plugin-local-api.ts` (포트 5191, `.env.local` 로드)

## 시작하기

### 1. 환경 변수

`.env.example`을 복사해 `.env.local`을 만듭니다. **`VITE_` 접두사 사용 금지** (클라이언트 노출 방지).

```env
DART_API_KEY=your_dart_opendart_api_key
OPENAI_API_KEY=your_openai_api_key
```

- [Open DART](https://opendart.fss.or.kr/) API 키 발급
- [OpenAI Platform](https://platform.openai.com/) API 키 발급 (결제·크레딧 필요)

### 2. 설치 및 로컬 실행 (권장)

```bash
npm install
npm run dev
```

- **URL:** http://localhost:5191/
- Vite 개발 서버에 DART·OpenAI 프록시가 내장되어 있어 `vercel dev` 없이도 전체 기능 사용 가능
- 첫 기업 검색 시 DART 고유번호 목록 로딩으로 **10초 내외** 소요될 수 있음

### 3. Vercel CLI로 실행 (선택)

```bash
npx vercel dev
```

Vercel 계정 로그인이 필요합니다.

### 4. 프로덕션 빌드

```bash
npm run build
```

## Vercel 배포

**GitHub 저장소:** https://github.com/saoj1104/goorm-260529-dart-gpt

### 방법 A — Vercel 대시보드 (권장)

CLI 로그인 오류가 나는 경우(Windows 한글 계정명 등) 아래 순서로 진행하세요.

1. [vercel.com/new](https://vercel.com/new) 접속 후 GitHub 로그인
2. **Import** → `saoj1104/goorm-260529-dart-gpt` 선택
3. Framework Preset: **Vite** (자동 감지)
4. **Environment Variables** 추가 (Production · Preview · Development 모두 권장)
   - `DART_API_KEY` = Open DART API 키
   - `OPENAI_API_KEY` = OpenAI API 키
5. **Deploy** 클릭 → 빌드 완료 후 `*.vercel.app` URL에서 확인
6. 이후 `main` 브랜치에 push할 때마다 자동 재배포

### 방법 B — Vercel CLI

[토큰 발급](https://vercel.com/account/settings/tokens) 후:

```powershell
$env:VERCEL_TOKEN="발급한_토큰"
npx vercel link --yes --project goorm-260529-dart-gpt
npx vercel env add DART_API_KEY production
npx vercel env add OPENAI_API_KEY production
npx vercel deploy --prod --yes
```

### 배포 후 확인

- 홈: `https://<프로젝트명>.vercel.app/`
- API: `/api/corp-search`, `/api/compare` (서버리스 함수)
- 환경 변수 미설정 시 검색·GPT 분석이 500 오류로 실패합니다.

## 프로젝트 구조

```
src/
├── api/              # 클라이언트 fetch (corp-search, compare)
├── components/       # Header, CompanySelector, FinancialTable, AIReport
├── pages/            # Dashboard
├── store/            # useFinanceStore.ts
├── types/            # finance.ts
└── utils/            # formatter.ts (억 원, %, ROE·부채비율)

api/
├── compare.ts        # DART 재무 + GPT 분석 통합
├── corp-search.ts    # 상장 기업 검색
└── _lib/
    ├── dart.ts           # DART API·corpCode 파싱
    ├── openai.ts         # GPT Structured Outputs
    └── openai-errors.ts  # OpenAI 오류 한글 메시지

vite-plugin-local-api.ts  # 로컬 /api 라우트
vercel.json
.env.example
```

## 사용 방법

1. 기업명 검색 (예: 삼성전자, SK하이닉스) 후 목록에서 선택
2. **최소 2개·최대 3개** 기업 선택 (1개만 선택 시 비교 버튼 비활성)
3. 사업연도 확인 (기본: 전년도, 연간 사업보고서 `reprt_code=11011`)
4. **재무 비교 · AI 분석** 클릭
5. 재무 그리드 + 하단 AI Opinion 확인

## 오류 수정 및 개선 이력

개발·테스트 과정에서 확인·수정한 항목입니다.

### 1. 기업 검색 결과 0건 / 비교 버튼 비활성

| 원인 | 조치 |
|------|------|
| DART `corpCode.xml`에 `corp_cls` 필드 없음 → KOSPI(`Y`) 필터가 항상 0건 | 상장사는 **6자리 `stock_code`** 존재 여부로 식별 |
| `stock_code`가 XML에서 숫자(`5930`)로 파싱되어 `005930` 검증 실패 | `padStart(6, '0')`로 종목코드 정규화 |
| `stock_code.includes()` 호출 시 숫자 타입 오류 | `String()` 변환 후 검색 |

### 2. 로컬 개발 환경

| 원인 | 조치 |
|------|------|
| `vercel dev` — Vercel 로그인·헤더 오류로 기동 실패 | `vite-plugin-local-api.ts`로 `/api` 내장, **포트 5191** 고정 |
| `npm run dev`만으로는 API 미동작 | 동일 포트에서 DART·GPT 프록시 처리 |

### 3. OpenAI `insufficient_quota`

| 원인 | 조치 |
|------|------|
| OpenAI 계정 크레딧·결제 한도 초과 (앱 버그 아님) | `openai-errors.ts`에서 한글 안내 메시지 표시 |
| GPT 실패 시 전체 요청 실패 | DART 재무 데이터는 **200 응답으로 반환**, `gptWarning`으로 AI만 실패 안내 |

**사용자 조치:** [OpenAI Billing](https://platform.openai.com/settings/organization/billing)에서 결제·크레딧 확인 후 `.env.local`의 `OPENAI_API_KEY` 갱신 및 서버 재시작.

### 4. UX 개선

- 비교 버튼 아래 선택 상태 안내 (2개 미만 시 “1개 더 선택”)
- 검색 결과 없음 메시지
- GPT 오류 시에도 재무 표는 표시

## 주의사항

- AI 투자 의견은 **정보 제공 목적**이며 투자 권유가 아닙니다.
- PER 등은 시장가 없이 AI가 추정한 참고값입니다.
- `.env.local`은 Git에 커밋하지 마세요 (`*.local`은 `.gitignore` 처리됨).

## 라이선스

교육·포트폴리오 목적 프로젝트입니다.
