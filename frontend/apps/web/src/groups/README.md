# Groups (L3 라우트 묶음)

한 묶음(여러 화면이 같은 의미로 쓰는 영역) 안에서만 쓰는 표현(UI · 표현용 훅 · 토큰)을 둔다 — `.agents/guides/ui-layers.md`(issue #381).

## 지금 있는 묶음
- `course`: 코스 입력 · 결과 · 지도 · 저장 화면 공통 표현(아이콘 · 카드 · 경로 · 배지 · 상세), `tokens.css`, stories
- `entry`: 홈 · 온보딩이 함께 쓰는 토큰(`tokens.css`)만
- 묶음에 속한 슬라이스 목록 원본: `apps/web/ui-owners.json`

## 규칙
- 의존 방향: `features → groups → entities → shared → @dayro/ui`. 묶음은 다른 묶음 · 위 층(features · widgets · app)을 import 하지 않는다.
- 묶음 밖에서는 `@/groups/<묶음>` 루트(`index.ts`)로만 import 한다.
- 도메인 개념이 있는 비 UI 코드(타입 · 순수 규칙)는 묶음이 아니라 `entities` 에 둔다.
- 묶음 토큰(`tokens.css`)은 그 묶음만 쓴다. web 전체가 쓰는 값은 `shared`, web · admin 이 함께 쓰는 값은 `@dayro/ui`.
- 묶음 안 모듈을 쓰는 화면이 하나뿐이면 그 슬라이스로 내린다(과공유).
- 검사: `npm run check:ui` · `npm run check:boundaries`.
