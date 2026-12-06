<div align="center">

# 💘 Dayro

**시간대, 지역, 목적을 입력하면 AI가 데이트 코스를 구성하는 웹 서비스**

[🌐 day-ro.com](https://day-ro.com) · [📷 Instagram @dayro_app](https://www.instagram.com/dayro_app/)

![Next.js 16](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React 19 TypeScript](https://img.shields.io/badge/React_19_TypeScript-61DAFB?logo=react&logoColor=black)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![OpenNext Cloudflare Workers](https://img.shields.io/badge/OpenNext_Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)

| 기간 | 형태 | 역할 |
| --- | --- | --- |
| 2026.04 ~ 베타 운영 중 (2026.11 기준, 1.0.0-rc.10) | 4인 팀 프로젝트 | 프론트엔드 (디자인 구현, 화면과 BFF, 성능, 코드 경계 검사 도구) |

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

## 3. 기술 스택

| 영역 | 기술 |
| --- | --- |
| 앱 | Next.js 16 (App Router), React 19, TypeScript 5 |
| 스타일 | Tailwind CSS v4, CSS Modules, 디자인 토큰 패키지(@dayro/ui) |
| API | BFF(Route Handler), zod/mini, MSW |
| 지도, 인터랙션 | Kakao Maps SDK, dnd-kit |
| 배포 | OpenNext, Cloudflare Workers |
| 모노레포 | Turborepo, npm workspaces |
| 검증 | Vitest, Playwright, Storybook |
| AI 에이전트 | Claude Code, Codex |

### 기술 선택 이유

| 결정 | 비교 | 선택 | 이유 |
| --- | --- | --- | --- |
| 인증 토큰 보관 | 브라우저 보관 vs 서버 측 쿠키 + BFF | 서버 측 쿠키 + BFF | 브라우저에 토큰을 보관하면 스크립트를 통한 노출 위험이 있었습니다. 토큰 쿠키는 스크립트에서 접근할 수 없도록 설정했습니다 |
| 요청, 응답 검증 | zod vs zod/mini | zod/mini | 번들 크기가 작습니다. import 방식에 따라 사용하지 않는 로케일 데이터가 포함되는 비용이 있었습니다 |
| 공용 UI 패키지 | 사전 빌드 vs 소스 직접 컴파일 | 소스 직접 컴파일 | 별도 빌드 단계 없이 변경 사항이 즉시 반영됩니다. 대신 패키지 변경 시 두 앱이 모두 재빌드되고, 앱 CSS에 공용 패키지 스타일이 함께 포함됩니다 |
| 라우트 묶음 관리 | 라우트 폴더 이동 vs 소속표(`ui-owners.json`) | 소속표 | URL과 라우팅을 변경하지 않기 위해서입니다. 새 기능 폴더를 추가할 때 소속표를 함께 갱신해야 하며, 누락 시 검사에서 실패합니다 |

## 4. 아키텍처

<img src="docs/diagrams/architecture.png" alt="Dayro 프론트엔드 아키텍처" width="100%">

- 브라우저는 Next.js 서버(BFF)만 호출하며, BFF가 쿠키에 보관된 인증 토큰으로 API를 대신 호출합니다. 요청과 응답은 zod 계약으로 검증합니다.
- 화면 코드는 기능 단위 레이어로 구성되며, 레이어 간 import는 상위에서 하위로만 허용됩니다.
- UI는 사용 범위에 따라 범용 패키지, 앱 공통, 라우트 묶음의 세 층으로 구분됩니다.

## 5. 트러블슈팅

### 공용 UI 묶음 때문에 모든 화면에 코스 UI가 포함된 문제

- **문제**: 공용 묶음을 통해 모든 화면의 번들에 코스 UI가 포함되었습니다.
- **원인**: 하나의 공용 UI 폴더에 두 앱 공통 요소, 앱 화면 틀, 코스 전용 UI, 단일 화면 전용 버튼이 혼재해 배치 기준이 불명확했습니다.
- **해결**: 기능 폴더별 소속 라우트 묶음을 소속표(`ui-owners.json`)로 정의하고, TypeScript Compiler API로 import 경로를 해석해 경계 위반을 검사하는 `tooling/ui-guard`를 개발했습니다. ESLint 규칙도 같은 소속표에서 자동 생성했으며, 구조 이전은 5단계 PR로 나누어 단계별로 빌드 CSS를 비교했습니다. 코스 UI를 묶음으로 분리한 결과 대부분 화면의 초기 JS가 약 13KB 감소했습니다.

### 첫 운영 측정에서 LCP가 실제보다 크게 기록된 문제

- **문제**: 최초 운영 측정에서 홈과 시작 화면의 LCP가 4초대로 기록되었습니다. 같은 코드를 로컬 빌드로 측정하면 2.8초였고, 운영 측정값은 0.5초 단위로 끊어져 기록되었습니다.
- **원인**: 헤드리스 크롬이 첫 렌더링을 0.5초 간격으로 최대 2초 늦게 기록했습니다. 여기에 회차마다 달라지는 네트워크 왕복 시간과 서버 응답 시간이 더해져, 같은 코드에서도 LCP가 2초에서 5초 사이로 흔들렸습니다.
- **해결**: 회차마다 새 브라우저를 띄워 측정하도록 측정 도구를 고치고, 운영 환경의 전 화면을 모바일 기준으로 5회씩 측정해 기준값을 다시 세웠습니다. 개선 효과는 편차가 큰 LCP 대신 JS 전송량, TBT 등 편차가 작은 지표로 판단했고, 저하 원인별로 PR을 분리해 배포 후 같은 방식으로 재측정했습니다. 번들 예산을 CI에 적용했으며, 운영 모바일 기준 12개 화면 중 11개가 목표(LCP 2.5초, TBT 200ms, CLS 0.1, 점수 90)를 달성했습니다.

### 모바일 카카오 로그인 후 입력 중이던 단계가 유실된 문제

- **문제**: 모바일 카카오 로그인 과정에서 새 탭으로 복귀하는 경우 입력 중이던 단계가 유실되었습니다.
- **원인**: 탭 단위 저장소는 앱 전환 시 유실됩니다.
- **해결**: 로그인 직전 상태를 30분간 유효한 인계 저장소에 보관하고, 복귀 시 1회 복원한 후 삭제하도록 했습니다.

### zod/mini 사용 시 불필요한 로케일 데이터가 번들에 포함된 문제

- **문제**: 사용하지 않는 로케일 데이터가 번들에 포함되었습니다.
- **원인**: zod/mini의 import 방식에 따라 로케일 데이터가 함께 포함되었습니다.
- **해결**: namespace import만 허용하는 lint 규칙을 별도로 적용했습니다.

### AI에 위임한 작업이 검증 없이 종료된 문제

- **문제**: AI에 작업을 위임할 때마다 결과 기준이 달랐고, 검증 없이 종료되는 작업이 발생했습니다.
- **원인**: 작업 전에 완료 조건을 정의하지 않았습니다.
- **해결**: Claude Code는 UI, Codex는 로직과 검증을 담당하도록 역할을 분리했습니다. 작업 전 명세(PRD, SDD, tasks)로 완료 조건을 정의하고, 구현하지 않은 AI가 검증한 후에만 작업이 종료되도록 했습니다. 명세 없이 앱 코드를 변경하면 push 단계에서 차단됩니다.

## 폴더 구조

```text
frontend/apps/web            서비스 앱 (Next.js, BFF)
  src/app                    라우트, BFF Route Handler
  src/widgets                화면 조합
  src/features               기능 단위 모듈, 규칙
  src/groups                 라우트 묶음 공통 UI, 디자인 값
  src/entities               도메인 모델
  src/shared                 앱 공통 UI, API 계약, 유틸리티
frontend/apps/admin          GA4 운영 대시보드 (배포 준비 중)
frontend/packages/ui         범용 UI, 디자인 토큰 (@dayro/ui)
frontend/tooling/ui-guard    UI 경계, 토큰 소유권 검사
```
