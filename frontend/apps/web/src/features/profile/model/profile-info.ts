import type { SessionUser } from "@/shared/api/auth/auth-session";
import { formatKoreanDate } from "@/shared/lib/format-date";
import type { ProfileInfoRow } from "../ui/ProfileInfoList";

/**
 * 현재 로그인 사용자를 내 정보 행 목록으로 변환한다.
 * 연동 계정 · 닉네임 · 가입일만 표시한다.
 *
 * @param user 현재 로그인 사용자.
 */
export function buildProfileInfoRows(user: SessionUser): ProfileInfoRow[] {
  const rows: ProfileInfoRow[] = [
    { label: "연동 계정", value: "카카오" },
    { label: "닉네임", value: user.nickname ?? "-" },
  ];

  rows.push({ label: "가입일", value: formatKoreanDate(user.joinedAt) });

  return rows;
}
