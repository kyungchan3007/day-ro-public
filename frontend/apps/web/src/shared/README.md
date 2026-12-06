# Shared

둘 이상의 소비 단위에서 실제로 재사용되는, 도메인 용어가 없는 공용 코드를 둔다 — 규칙 원본 `.agents/guides/ui-layers.md`.

## 허용 대상
- 공용 UI primitive
- 공용 유틸리티
- 공용 설정
- 공용 타입
- 공용 API client 기반 코드
- BFF endpoint 경로 관리

## 금지 대상
- 특정 feature 전용 비즈니스 로직
- 특정 도메인 흐름에만 쓰이는 helper
- feature 내부 구현을 아는 코드

## 규칙
- `shared`는 feature를 import하지 않는다.
- 재사용 근거 없이 코드를 먼저 shared로 빼지 않는다(쓰는 단위가 1개 이하면 소비자 쪽으로 내린다).
- 경로 · 파일 이름에 도메인 단어(course · place · situation …)를 쓰지 않는다 — 도메인 코드는 `entities`(예외는 ui-owners `sharedExemptions`).
- 슬라이스에서 shared 를 import 할 때는 상대경로가 아니라 `@/shared/…` 를 쓴다.
- shared 코드는 작고 안정적인 public API를 가진다.
- BFF endpoint는 `src/shared/api/endpoints.ts`에서 관리한다.
- 한 슬라이스만 쓰는 요청 함수는 그 feature 의 `api`에 둔다(2곳 이상이 쓰면 공통 위치로 — `.agents/guides/ui-layers.md`).
- 디자인 토큰 · 공용 UI 규칙은 `src/shared/ui/README.md` 를 따른다.
