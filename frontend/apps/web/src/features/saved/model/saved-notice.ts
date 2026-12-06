import { ROUTES } from "@/shared/config/routes";
import { savedStatic } from "@/shared/static/saved";

/** 저장 목록 일회성 안내 코드 → 문구. 자유 문구 쿼리는 받지 않는다(issue #139 S4 와 같은 기준). */
const SAVED_NOTICE_MESSAGES = {
  deleted: savedStatic.notice.deleted,
} as const;

export type SavedNotice = keyof typeof SAVED_NOTICE_MESSAGES;

/** 안내를 붙인 저장 목록 주소(예: 이미 삭제된 코스를 열었을 때, 오류 정리 3단계 잔여). */
export function savedListNoticePath(notice: SavedNotice): string {
  return `${ROUTES.saved}?notice=${notice}`;
}

/** 쿼리 안내 코드 → 문구. 모르는 코드면 undefined. */
export function getSavedNoticeMessage(notice?: string): string | undefined {
  return notice && Object.hasOwn(SAVED_NOTICE_MESSAGES, notice)
    ? SAVED_NOTICE_MESSAGES[notice as SavedNotice]
    : undefined;
}
