/**
 * auth 좁은 공개 진입점 — 루트 레이아웃(모든 페이지에 실림).
 * 기본 배럴을 가져오면 로그인 · 가입 · 생년월일 폼까지 모든 페이지 첫 로드에 섞여 들어가므로 따로 낸다(2026-12-05 번들 예산).
 */
export { StorageReset } from "./ui/withdraw/StorageReset";
export { TerminationNotice } from "./ui/termination/TerminationNotice";
