# Shared API

BFF endpoint와 공용 API 기반 코드를 관리한다.

## 폴더
- 루트: BFF 공통(`endpoints.ts` · `bff-client.ts` · `bff-request-error.ts` · `bff-messages.ts` · `api-error-message.ts` · `error-codes.ts`) · `openapi/`
- `auth/`: 인증 쿠키 · 세션 · 해지 안내(서버 계약 `server-auth*` · `server-termination*`)
- `backend/`: 외부 백엔드 transport(주소 · 요청 · 오류 · 클라이언트 IP · 기기 id · 응답 쿠키 · CSP 보고)
- `course/`: 코스 · 상황 입력 · 장소 사진 서버 계약
- `feedback/`: 문의 · 설문 서버 계약
- 폴더 바로 아래 코드 파일은 10개까지(ui-guard `folders`) — 넘으면 주제별 하위 폴더로

## 규칙
- 외부 백엔드 URL을 직접 노출하지 않는다.
- 클라이언트와 feature 코드는 BFF endpoint만 사용한다.
- page/layout/Route Handler 같은 서버 진입점도 외부 백엔드 transport 파일을 직접 import하지 않는다.
- 서버 진입점은 `server-*.ts`의 프런트 서버 계약 계층을 통해 같은 캐시 정책과 응답 계약을 공유한다.
- BFF endpoint 경로는 `endpoints.ts`에서 관리한다.
- BFF 응답 `message`(실패 · 기본 문구, 로그아웃 완료 안내 포함)는 `bff-messages.ts`에서 관리한다(서버 로그 문구 제외, issue #284).
- 백엔드 오류 코드(ErrorCode 28개)의 상태 · 화면 동작은 `error-codes.ts` 한 곳에서 관리한다. BFF 실패 응답은 코드를 백엔드와 같은 형식(`data: { code }`)으로 전달하고, 브라우저에서는 `BffRequestError.code` 로 읽는다. 서버 판정은 `isBackendError(error, code)`.
- 백엔드 계약 스키마는 `openapi/dayro.openapi.ts` 단일 파일에서 관리한다.
- feature별 요청 함수는 각 feature의 `api`에 두되, 계약은 shared openapi 파일을 소비한다.
- 인증, 토큰, 쿠키, 헤더 조합은 BFF 또는 서버 계층에서 처리한다.
