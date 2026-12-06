/**
 * auth feature public API.
 * 슬라이스 외부(widgets/app)는 이 배럴을 통해서만 접근한다.
 */

export { KakaoLoginForm } from "./ui/KakaoLoginForm";

export { AgeCheckForm } from "./ui/birth-date/AgeCheckForm";

export { SignupCheckForm } from "./ui/SignupCheckForm";

export { WithdrawReasonForm } from "./ui/withdraw/WithdrawReasonForm";
export { LoginNoticeToast } from "./ui/LoginNoticeToast";


export {
  getSessionUserDisplayName,
  getSessionUserInitial,
} from "./lib/session-user";
export { buildCourseLoginPath, getLoginContextMessage, getLoginErrorMessage } from "./model/oauth";
export { buildUnder14BlockPath } from "./model/age-check";
export { requestAuthSession } from "./api/session";

export type { AuthSession, SessionUser } from "./model/session";

export { TerminatedStorageCleanup } from "./hooks/termination/TerminatedStorageCleanup";
