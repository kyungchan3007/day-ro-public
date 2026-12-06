/**
 * auth 좁은 공개 진입점 — 코스 생성 직전 기존 회원 생년월일 화면(widgets/situation).
 * 기본 배럴에 두면 배럴을 쓰는 모든 화면(로그인 · 나이 확인 · 첫 화면 등) 첫 로드에 섞여 들어가므로 따로 낸다(2026-12-05 번들 예산).
 */
export { BirthYearForm } from "./ui/birth-date/BirthYearForm";
export { useBirthYearForm } from "./hooks/birth-date/useBirthYearForm";
