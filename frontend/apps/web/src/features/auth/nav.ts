/**
 * auth 좁은 공개 진입점 — 화면 상단 바(역할분담 8단계).
 * 14개 화면이 상단 바 하나 때문에 기본 배럴(로그인 · 가입 · 탈퇴 폼 등)을 가져오지 않도록 따로 낸다.
 * 상단 바는 세션 메뉴를 품어 auth 가 소유한다(shared 로 옮기면 shared 가 auth 를 알게 됨).
 */
export { AccountNavBar } from "./ui/AccountNavBar";
