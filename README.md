<div align="center">

# 💘 Dayro

**시간대, 지역, 목적을 입력하면 AI가 데이트 코스를 구성하는 웹 서비스**

[🌐 day-ro.com](https://day-ro.com) · [📷 Instagram @dayro_app](https://www.instagram.com/dayro_app/)

![Next.js 16](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React 19 TypeScript](https://img.shields.io/badge/React_19_TypeScript-61DAFB?logo=react&logoColor=black)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![OpenNext Cloudflare Workers](https://img.shields.io/badge/OpenNext_Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)

**기간** 2026.04 ~ 베타 운영 중 (2026.12 기준, 1.0.0-rc.14)<br>
**형태** 4인 팀 프로젝트<br>
**역할** 프론트엔드 (디자인 구현, 화면과 BFF, 성능, 코드 경계 검사 도구)

</div>

> [!NOTE]
> 본 저장소는 팀 저장소의 프론트엔드 코드를 공개용으로 정리한 스냅샷이며, 단독으로 실행되지 않습니다.

## 1. 프로젝트 소개

사용자가 시간대, 지역, 목적을 선택하면 AI가 장소를 선정하고 방문 순서에 따라 코스를 구성합니다. 사용자는 지도에서 코스의 동선을 확인하고 방문 순서를 변경할 수 있으며, 완성된 코스는 네이버 길찾기와 연동됩니다.

디자이너의 Figma 시안을 디자인 토큰과 공용 컴포넌트로 구현하고, 서비스 전 화면과 BFF를 담당했습니다. 운영 환경의 성능 측정과 모듈 간 import 경계 검사도 맡았습니다.

## 2. 주요 기능

<img src="docs/diagrams/screens.png" alt="Dayro 카카오 로그인 · 홈 · 완성된 코스 화면" width="100%">

<p align="center">카카오 로그인, 홈, 완성된 코스 화면</p>

- 시간대, 지역, 목적 선택으로 AI 데이트 코스 생성
- 지도에서 코스 동선 확인과 방문 순서 변경
- 네이버 길찾기 연동
- 코스 저장과 카카오톡 공유

## 3. 아키텍처

<img src="docs/diagrams/architecture.png" alt="Dayro 프론트엔드 아키텍처" width="100%">

- 브라우저는 Next.js 서버(BFF)만 호출하며, BFF가 쿠키에 보관된 인증 토큰으로 API를 대신 호출합니다. 요청과 응답은 zod 계약으로 검증합니다.
- 화면 코드는 기능 단위 레이어로 구성되며, 레이어 간 import는 상위에서 하위로만 허용됩니다.

```text
app → widgets → features → groups → entities → shared → @dayro/ui
라우트 · BFF   화면 조합   기능 조각   묶음 UI    도메인 모델  앱 공통   범용 UI · 토큰
```

## 4. 공통 컴포넌트 설계

공통 UI 를 "얼마나 넓게 쓰이는가"로 세 층으로 나눴습니다. 아래 층일수록 더 많은 곳에서 쓰이고, 위 층의 사정을 모릅니다.

```text
L3  라우트 묶음 · 기능 조각   groups/course, features/*      장소 카드 · 경로 · 코스 탭, 슬라이스 토큰
 ↓
L2  앱 공통                  apps/web/src/shared/ui         앱 셸 · 내비게이션 · 사이드 메뉴 · 시트 래퍼
 ↓
L1  범용 패키지              packages/ui (@dayro/ui)        버튼 · 다이얼로그 · 셀렉트 · 토스트 · 시트 · 디자인 토큰
```

<details>
<summary><b>층별로 넣는 것과 넣지 않는 것</b></summary>

- **L1 · 범용 패키지 `@dayro/ui`**
  - 서비스 앱과 운영 대시보드 두 앱이 **같은 모양 · 같은 의미**로 쓰는 요소만 둡니다.
  - 도메인 용어(코스 · 장소), 앱 화면 틀(640px 앱 컬럼), 앱 코드 import 는 넣지 않습니다.
  - 동작은 훅으로 분리해 `@dayro/ui/hooks` 로 엽니다: 포커스 트랩이 들어간 모달 · 시트 다이얼로그, 제어/비제어 겸용 상태, hydration 안전한 클라이언트 판별
  - 빌드 단계 없이 소스를 앱이 직접 컴파일합니다(`transpilePackages`). 수정이 즉시 두 앱에 반영됩니다.
- **L2 · 앱 공통 `shared/ui`**
  - 서비스 앱에만 있는 화면 틀입니다: 앱 셸, 내비게이션, 사이드 메뉴, 하단 액션 바, 토스트 위치
  - 범용 시트는 L1 에 두고, 앱 컬럼 폭만 L2 래퍼가 주입합니다. 앱에서 L1 시트를 직접 쓰면 lint 가 막아 폭 누락을 방지합니다.
- **L3 · 라우트 묶음 `groups/*` · 기능 조각 `features/*`**
  - 코스 화면들만 쓰는 장소 카드 · 경로 표시 · 코스 탭은 `groups/course` 한 곳에 모았습니다.
  - 묶음 밖에서는 `@/groups/course` 루트로만 가져오고, 다른 묶음끼리는 import 하지 않습니다.

</details>

<details>
<summary><b>디자인 토큰도 같은 3층으로</b></summary>

- 범용 토큰(색 · 글자 크기 · 모서리 · 그림자 · 모션 · 레이어)은 `@dayro/ui/theme.css` 한 곳에서 정의합니다.
- 앱 · 묶음 · 슬라이스에서만 쓰는 값은 각자의 `tokens.css` 에 두고, 앱 `globals.css` 가 유일한 조립점입니다.
- 컴포넌트는 의미 토큰만 씁니다(`bg-primary`, `text-label`, `rounded-card`). 원본 색 단계나 Tailwind 기본 크기(`text-sm`, `duration-200`)는 검사에서 실패합니다.

</details>

<details>
<summary><b>언제 공통으로 올리는가</b></summary>

- **두 곳 이상에서 쓰이면** 가장 낮은 공통 위치로 올립니다.
  - 도메인 개념이 있는 비 UI 코드 → `entities`
  - 한 묶음 안에서만 쓰는 표현 → `groups/<묶음>`
  - 도메인 용어가 없는 앱 공통 → `shared`
  - 두 앱이 함께 쓰는 것 → `packages/*`
- 반대로 공통 위치에 있는데 쓰는 곳이 하나뿐이면 **과공유**로 보고 쓰는 쪽으로 내립니다.
- 모양이 비슷해도 바뀌는 이유가 다르면 합치지 않습니다. 이 판단은 자동 검사가 아니라 리뷰에서 합니다.

</details>

## 5. 코드 관리 방식

규칙을 문서로만 두면 사람이 놓치는 순간 무너지기 때문에, **규칙마다 검사기를 붙이고 커밋 → push → CI 세 단계에서 걸러지게** 했습니다.

<details>
<summary><b>커밋할 때 (husky + lint-staged)</b></summary>

- **pre-commit**
  - `develop` · `main` 직접 커밋 금지, 브랜치 이름 규칙(`feat/#123-설명`) 검사
  - 추가된 줄에서 비밀값(키 · 토큰 · 개인 키 · `.env` 파일) 검사
  - lint-staged 로 스테이징된 파일만 ESLint, 그리고 UI 경계 · 토큰 검사(ui-guard). 스테이징 안 된 변경은 잠시 숨기고 **실제로 커밋될 내용 기준**으로 검사
- **commit-msg**: `FE feat: 설명 (#123)` 형식이 아니면 커밋 거부
- **pre-push**: 앱 코드를 바꿨는데 같은 브랜치에 작업 명세(SDD · tasks)가 없으면 push 거부

</details>

<details>
<summary><b>경계 검사 (ui-guard)</b></summary>

- import 경로를 실제로 해석해 레이어 방향 · 묶음 경계 · 다른 슬라이스 내부 경로 접근을 검사
- 기능 폴더마다 소속을 적은 소속표(`ui-owners.json`)와 대조, 소속표에 없는 폴더는 실패
- `shared` 경로에 도메인 단어가 들어가면 실패
- 토큰을 정해진 범위 밖에서 쓰거나, 같은 토큰을 두 파일에서 정의하면 실패
- L1 패키지 class 가 범용 토큰만으로 같은 CSS 를 만드는지 Tailwind 엔진으로 직접 비교
- 빌드된 CSS 에서 inline style · SVG 가 참조하는 토큰이 지워지지 않았는지 확인
- 한 폴더에 코드 파일 10개 초과, `src` 바로 아래 `utils` · `components` 같은 평면 폴더 금지

</details>

<details>
<summary><b>코드 규칙 (ESLint · knip)</b></summary>

- 같은 소속표에서 ESLint 경계 규칙을 생성해 편집기에서 바로 경고
- 직접 만든 규칙 `no-logic-in-tsx`: tsx 는 화면만 그리고, 상태 · 효과는 훅, 계산은 순수 함수로 분리
- knip 으로 쓰이지 않는 파일 · export 를 0 으로 유지

</details>

<details>
<summary><b>머지할 때 (GitHub Actions)</b></summary>

- 변경된 영역만 골라 실행(Turborepo): lint, 타입 검사, 단위 테스트(Vitest), 빌드, Cloudflare Workers 빌드 · 스모크
- UI 경계 검사와 빌드된 CSS 의 토큰 보존 검사
- 라우트별 번들 예산: 초기 JS 가 기준보다 늘면 실패
- 영향 받는 화면만 골라 Playwright e2e 를 나눠 실행
- PR 마다 changesets 변경 기록 필수, 버전 · 릴리스 노트는 릴리스 워크플로가 생성

</details>

<details>
<summary><b>문서화 (Storybook)</b></summary>

- 디자인 토큰 목록(Foundations)과 공용 컴포넌트 스토리 52개
- 접근성 검사 애드온(a11y)과 스토리 기반 컴포넌트 테스트(Vitest 연동)

</details>

## 6. 트러블슈팅

> 증상보다 **원인을 어떻게 좁혔는지**, 여러 선택지 중 **무엇을 감수하고 골랐는지**, **재발을 무엇으로 막았는지**를 중심으로 정리했습니다.

- **운영 LCP 측정값을 믿을 수 없음** → 측정 방식 재설계, 12개 화면 중 11개 목표 달성
- **공용 UI 폴더 하나가 전 화면 번들을 키움** → 초기 JS 약 13KB 감소, 경계 위반은 CI 에서 차단
- **화면 이동 시 지도 부트스트랩 script 경고** → 서버 HTML 에서만 렌더, 이동 경로는 SDK 미리 받기로 보완
- **모바일 카카오 로그인 후 입력 단계 유실** → 탭 밖 인계 저장소로 단계 복원

<details>
<summary><b>1. 측정값부터 의심한 성능 개선: 운영 LCP 가 실제보다 크게 기록된 문제</b></summary>

- **상황**: 첫 운영 측정에서 홈 · 시작 화면 LCP 가 4초대. 같은 코드를 로컬 빌드로 재면 2.8초였습니다.
- **가설과 검증**
  - 코드 문제라면 로컬과 운영의 차이가 일정해야 하는데, 운영 값만 **0.5초 단위로 끊겨** 기록됐습니다 → 측정 도구 쪽을 먼저 의심했습니다.
  - 헤드리스 크롬이 첫 렌더를 0.5초 간격으로 최대 2초 늦게 기록하는 것을 확인했습니다.
  - 여기에 회차마다 달라지는 네트워크 왕복 · 서버 응답 시간이 더해져, 같은 코드에서도 LCP 가 **2초 ~ 5초**로 흔들렸습니다.
- **판단**: 이 상태로는 어떤 수정도 효과를 증명할 수 없다고 보고, 코드보다 **측정 기준을 먼저 고쳤습니다**.
- **해결**
  - 회차마다 새 브라우저로 측정하도록 측정 도구를 수정
  - 운영 전 화면을 모바일 기준 5회씩 측정해 기준값을 다시 세움
  - 개선 판단은 편차가 큰 LCP 대신 **JS 전송량 · TBT** 처럼 편차가 작은 지표로
  - 저하 원인별로 PR 을 나누고, 배포 후 같은 방식으로 재측정
- **결과**: 운영 모바일 기준 **12개 화면 중 11개**가 목표(LCP 2.5초 · TBT 200ms · CLS 0.1 · 점수 90) 달성
- **재발 방지**: 라우트별 번들 예산을 CI 에 걸어, 초기 JS 가 늘어나는 PR 은 머지 전에 실패하게 했습니다.
- **회고**: 성능 작업의 첫 단계는 최적화가 아니라 **측정값을 믿을 수 있는지 확인하는 일**이었습니다.

</details>

<details>
<summary><b>2. 코드 위치가 곧 번들: 공용 UI 폴더 하나가 전 화면에 코스 UI 를 실은 문제</b></summary>

- **상황**: 코스 화면에서만 쓰는 UI 가 공용 묶음을 타고 **거의 모든 화면의 초기 번들**에 포함됐습니다.
- **원인**: 하나의 `shared/ui` 에 두 앱 공통 요소, 앱 화면 틀, 코스 전용 UI, 단일 화면 전용 버튼이 섞여 있었습니다. "어디에 둘지" 기준이 없으니 import 한 줄로 경계가 무너졌습니다.
- **선택지와 판단**
  - 라우트 폴더 자체를 옮기기 → URL · 라우팅이 바뀌어 기각
  - 리뷰 규칙으로만 관리 → 사람이 놓치면 다시 무너지므로 기각
  - **소속표(`ui-owners.json`) + 자동 검사** 채택 → 새 기능 폴더마다 소속표를 갱신해야 하는 비용은 감수
- **해결**
  - UI 를 사용 범위에 따라 **범용 패키지(`@dayro/ui`) · 앱 공통 · 라우트 묶음** 3층으로 분리
  - TypeScript Compiler API 로 import 경로를 실제로 해석해 경계 위반을 찾는 `tooling/ui-guard` 개발
  - ESLint 규칙도 같은 소속표에서 생성해, 편집기에서 바로 경고
- **안전한 이전**: 구조 변경을 **5단계 PR** 로 나누고, 단계마다 빌드된 CSS 의 토큰 값 · 선언을 전후 비교해 **차이 0** 을 확인한 뒤 다음 단계로 넘어갔습니다.
- **결과**: 대부분 화면의 초기 JS 가 **약 13KB 감소**
- **재발 방지**: 소속표에 없는 폴더, 다른 묶음 import, 범위 밖 디자인 토큰 사용은 CI 에서 실패합니다.

</details>

<details>
<summary><b>3. 서버와 클라이언트의 경계: 화면 이동 때 지도 부트스트랩 script 경고가 난 문제</b></summary>

- **상황**: 저장 목록에서 상세 화면으로 이동할 때마다 React 가 "컴포넌트 안의 script 태그는 실행되지 않는다"는 경고를 냈습니다. 새로고침으로 들어오면 경고가 없었습니다.
- **원인**
  - 상세 화면은 지도 SDK 를 빨리 받기 위해 인라인 부트스트랩 script 를 HTML 에 넣고 있었습니다.
  - 서버 HTML 에 들어간 script 는 브라우저가 실행하지만, **앱 안 이동으로 클라이언트가 새로 그린 script 는 실행되지 않고** 경고만 남습니다.
- **선택지와 판단**
  - script 제거 → 새로고침 · 첫 진입에서 지도 SDK 를 받는 시점이 늦어져 기각
  - `next/script` 로 교체 → 실행은 되지만 HTML 파싱 중에 바로 받는 지금의 이점이 사라짐
  - **서버 HTML 에서만 렌더** 채택 → 클라이언트에서는 렌더하지 않음. 앱 안 이동에서는 부트스트랩이 빠지는 비용이 생김
- **해결**
  - 서버 렌더와 hydration 동안에는 script 를 그대로 두고, 클라이언트로 넘어간 뒤에는 렌더하지 않도록 hydration 안전한 판별 훅으로 분기
  - 빠지는 앱 안 이동 경로는 **저장 목록 카드를 누르는 순간(pointerdown · focus) 지도 SDK 를 미리 받기**로 보완. 문서당 1회만, 실패 시 1회 재시도
- **결과**: 경고 제거, 이동 경로의 지도 준비는 카드 터치 시점으로 앞당김
- **회고**: "어디서 렌더되느냐"에 따라 같은 태그가 다르게 동작합니다. 경고를 지우는 데서 끝내지 않고, **잃는 것(이동 경로의 선로딩)을 먼저 정리하고 그 비용을 메울 방법까지** 같이 설계했습니다.

</details>

<details>
<summary><b>4. 탭 밖으로 상태 넘기기: 모바일 카카오 로그인 후 입력 단계가 유실된 문제</b></summary>

- **상황**: 상황 입력 도중 로그인하면, 모바일에서는 카카오 앱을 거쳐 **새 탭으로 복귀**하는 경우가 있어 입력 중이던 단계가 사라졌습니다.
- **원인**: 입력 단계를 탭 단위 저장소에 두고 있었고, 탭 단위 저장소는 앱 전환 · 새 탭 복귀에서 이어지지 않습니다.
- **선택지와 판단**
  - 서버에 임시 저장 → 로그인 전 사용자라 식별 수단이 없어 기각
  - 영구 저장소에 그냥 보관 → 오래된 입력이 엉뚱한 시점에 되살아날 위험
  - **유효 시간이 있는 1회용 인계 저장소** 채택
- **해결**: 로그인 직전 상태를 30분간 유효한 인계 저장소에 보관하고, 복귀 시 **한 번만 복원한 뒤 바로 삭제**
- **결과**: 로그인 직후 입력하던 단계로 복귀. 로그아웃 후 재로그인 때도 같은 규칙으로 그 단계에 돌아옴

</details>

## 7. UX/UI 재설계

정적인 화면이 AI가 만든 것처럼 보인다는 문제의식에서 출발해, 색과 모양뿐 아니라 움직임까지 전 화면을 다시 설계했습니다. 화면마다 기존 화면을 그대로 재현한 뒤 변경안과 나란히 비교하며 하나씩 확정했습니다. (2026.12, 화면 시안 확정 · 모션 규칙 검토 중 · 구현 전)

- [🖼 확정 시안 전체 보기](https://kyungchan3007.github.io/day-ro-public/docs/redesign/) — 22개 화면 기존 vs 변경 한 페이지
- [🎞 모션 규칙 눌러보기](https://kyungchan3007.github.io/day-ro-public/docs/redesign/motion-system.html) — 등장 · 텍스트 · 숫자 · 고르기 · 단계 이동 · 시트
- [📱 홈 세로 커버플로우 만져보기](https://kyungchan3007.github.io/day-ro-public/docs/redesign/home-coverflow.html) — 폰 안에서 스크롤

**바꾼 것**

- 강조색: 로고 보라(#7800e9)는 로고에만 두고, 화면은 한 톤 차분한 보라(#6a4bd6)로. 보라는 버튼 · 선택 표시에만 사용
- 아이콘: 이모지 · 선 아이콘을 작은 3D 아이콘으로. 장소 종류 7가지(식사 · 카페 · 산책 · 야경/바 · 쇼핑 · 전시 · 액티비티)마다 아이콘 하나
- 홈 동네 피드: 세로 스크롤 커버플로우. 1위가 가운데, 위 5위 · 아래 2위가 옅게 보이며 순위가 고리처럼 이어짐. "이 동네로 코스" 버튼은 가운데 사진에만
- 코스 결과: 장소 카드를 세로로 세워 이름이 덜 잘리게, 고른 순서를 위쪽 코스 줄에 아이콘으로 표시
- 상황입력 · 저장 · 찜한 코스: 흰 화면 · 왼쪽 정렬 큰 제목 · 체크포인트 원으로 흐름 통일

**모션 원칙**

- 홈 커버플로우와 이질감이 없도록 모든 화면이 위아래 한 축 · 같은 젖힘 · 같은 곡선으로 움직임
- 숫자는 처음 나타날 때 카운트업, 값이 바뀌면 굴림(남은 횟수 · 장소 수 · n/3). 날짜 · 평점처럼 읽어야 하는 값은 고정
- 고르면 눌림 → 도장처럼 찍히는 선택 표시 → 3D 아이콘이 한 번 뜀. 튕기는 움직임은 고르는 순간에만
- 기기의 "동작 줄이기" 설정에서는 움직임 없이 끝 상태만 표시

<img src="docs/redesign/screens/00-motion-system.webp" alt="모션 규칙 시안" width="100%">

**화면별 기존 → 변경** (왼쪽 기존, 오른쪽 변경)

**시작**
<details>
<summary><b>첫 화면</b></summary>

<img src="docs/redesign/screens/01-start.webp" alt="첫 화면 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>온보딩</b></summary>

<img src="docs/redesign/screens/02-onboarding.webp" alt="온보딩 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>로그인</b></summary>

<img src="docs/redesign/screens/03-login.webp" alt="로그인 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>나이 확인</b></summary>

<img src="docs/redesign/screens/04-age-check.webp" alt="나이 확인 기존 · 변경 시안" width="100%">

</details>
**홈**
<details>
<summary><b>홈 동네 피드 (세로 커버플로우)</b></summary>

<img src="docs/redesign/screens/05-home-coverflow.webp" alt="홈 동네 피드 (세로 커버플로우) 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>홈 목적 카드</b></summary>

<img src="docs/redesign/screens/06-home.webp" alt="홈 목적 카드 기존 · 변경 시안" width="100%">

</details>
**코스 만들기**
<details>
<summary><b>1단계 시간</b></summary>

<img src="docs/redesign/screens/07-situation-time.webp" alt="1단계 시간 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>2단계 동네</b></summary>

<img src="docs/redesign/screens/08-situation-region.webp" alt="2단계 동네 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>3단계 목적</b></summary>

<img src="docs/redesign/screens/09-situation-purpose.webp" alt="3단계 목적 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>코스 만드는 중</b></summary>

<img src="docs/redesign/screens/10-situation-loading.webp" alt="코스 만드는 중 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>로딩 모션</b></summary>

<img src="docs/redesign/screens/11-situation-loading-motion.webp" alt="로딩 모션 기존 · 변경 시안" width="100%">

</details>
**코스**
<details>
<summary><b>코스 결과</b></summary>

<img src="docs/redesign/screens/12-course-result.webp" alt="코스 결과 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>확정 코스 (지도)</b></summary>

<img src="docs/redesign/screens/13-course-map.webp" alt="확정 코스 (지도) 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>코스 저장 시트</b></summary>

<img src="docs/redesign/screens/14-save-sheet.webp" alt="코스 저장 시트 기존 · 변경 시안" width="100%">

</details>
**찜한 코스**
<details>
<summary><b>찜한 코스 목록</b></summary>

<img src="docs/redesign/screens/15-saved-list.webp" alt="찜한 코스 목록 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>찜한 코스 상세</b></summary>

<img src="docs/redesign/screens/16-saved-detail.webp" alt="찜한 코스 상세 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>공유 링크 열기</b></summary>

<img src="docs/redesign/screens/17-share-redirect.webp" alt="공유 링크 열기 기존 · 변경 시안" width="100%">

</details>
**계정**
<details>
<summary><b>마이페이지</b></summary>

<img src="docs/redesign/screens/18-mypage.webp" alt="마이페이지 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>이용계약 해지 안내</b></summary>

<img src="docs/redesign/screens/19-terminated.webp" alt="이용계약 해지 안내 기존 · 변경 시안" width="100%">

</details>
**안내**
<details>
<summary><b>FAQ · 문의하기</b></summary>

<img src="docs/redesign/screens/20-faq.webp" alt="FAQ · 문의하기 기존 · 변경 시안" width="100%">

</details>
<details>
<summary><b>이용약관 · 개인정보 처리방침</b></summary>

<img src="docs/redesign/screens/21-legal.webp" alt="이용약관 · 개인정보 처리방침 기존 · 변경 시안" width="100%">

</details>

> 3D 아이콘: [3dicons](https://3dicons.co) (CC0), 식사 아이콘만 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT, [라이선스](docs/redesign/LICENSE-fluent-emoji.txt)). 시안의 장소 사진 자리는 회색 자리표시입니다.

## 8. 폴더 구조

```text
frontend/apps/web            서비스 앱 (Next.js, BFF)
  src/app                    라우트, BFF Route Handler
  src/widgets                화면 조합
  src/features               기능 단위 모듈, 규칙
  src/groups                 라우트 묶음 공통 UI, 묶음 토큰
  src/entities               도메인 모델
  src/shared                 앱 공통 UI, API 계약, 유틸리티
frontend/apps/admin          GA4 운영 대시보드 (배포 준비 중)
frontend/packages/ui         범용 UI, 디자인 토큰 (@dayro/ui)
frontend/tooling/ui-guard    UI 경계, 토큰 소유권 검사
```

## 9. 기술 스택

| 영역 | 기술 |
| --- | --- |
| 앱 | Next.js 16 (App Router), React 19, TypeScript 5 |
| 스타일 | Tailwind CSS v4, CSS Modules, 디자인 토큰 패키지(@dayro/ui) |
| API | BFF(Route Handler), zod/mini, MSW |
| 지도, 인터랙션 | Kakao Maps SDK, dnd-kit |
| 배포 | OpenNext, Cloudflare Workers |
| 모노레포 | Turborepo, npm workspaces |
| 검증 | Vitest, Playwright, Storybook 10 |
| 코드 관리 | husky, lint-staged, ESLint, knip, changesets, ui-guard |
| AI 에이전트 | Claude Code, Codex |
