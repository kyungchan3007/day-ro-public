/**
 * auth 좁은 공개 진입점 — 회원 홈 생년월일 시트(widgets/home, 2026-12-10).
 * 기본 배럴에 두면 배럴을 쓰는 모든 화면(로그인 · 나이 확인 · 첫 화면 등) 첫 로드에 섞여 들어가므로 따로 낸다(번들 예산).
 * 시트 · 입력 칸은 `MemberBirthYearCheck` 가 띄울 때만 지연 로드한다.
 */
export { MemberBirthYearCheck } from "./ui/birth-date/MemberBirthYearCheck";
