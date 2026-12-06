import Link from "next/link";

import { AgeCheckForm, SignupCheckForm } from "@/features/auth";
import {
  buildAgeCheckPath,
  buildAlreadyMemberPath,
  type AgeCheckIntent,
  type AgeCheckNotice,
  type SignupCheckError,
} from "@/features/auth/model/age-check";
import { authStatic } from "@/shared/static/auth";
import { buttonClassName } from "@dayro/ui";
import { CardScreenShell, ScreenCard } from "@/shared/ui/layout";

import styles from "./css/LoginScreen.module.css";
import { ROUTES } from "@/shared/config/routes";

export interface AgeCheckScreenProps {
  intent: AgeCheckIntent;
  /** 확인 후 돌아갈 내부 경로(서버 page 가 검증한 값). */
  next?: string;
  isUnder14: boolean;
  /** 신규 회원이 확인값 없이 카카오를 거쳐 돌아온 경우. */
  confirmRequired: boolean;
  /** 생년월일 확인값을 들고 갔지만 만료로 거절된 경우(issue #391). */
  verificationExpired?: boolean;
  /** 가입 확인 제출 오류(issue #391). */
  signupError?: SignupCheckError;
}

const quietLinkClass =
  "flex min-h-11 items-center justify-center text-control text-text-muted underline focus-ring";

/**
 * 만 14세 확인 화면 (widgets/auth, issue #324). 로그인 화면과 같은 골격을 쓴다.
 * 판단 · 이동은 app 과 Route Handler 가 맡고, 이 화면은 조각만 배치한다.
 */
export function AgeCheckScreen({
  intent,
  next,
  isUnder14,
  confirmRequired,
  verificationExpired = false,
  signupError,
}: AgeCheckScreenProps) {
  const copy = authStatic.ageCheck;
  const { service, privacy } = authStatic.login.terms;
  const notice: AgeCheckNotice | undefined = verificationExpired
    ? "verification_expired"
    : confirmRequired
      ? "confirm_required"
      : undefined;
  // 로그인 진입은 가입 확인(생년월일 + 약관 동의), 둘러보기는 기존 네 / 아니요(issue #391).
  const isSignup = intent === "login";
  const signupNotice = verificationExpired
    ? copy.signup.verificationExpiredNotice
    : confirmRequired
      ? copy.signup.confirmRequiredNotice
      : null;

  return (
    <CardScreenShell>
      {isUnder14 ? (
        <ScreenCard labelledBy="age-check-title">
          <div className={styles.copyBlock}>
            <h1 id="age-check-title" className="text-title-lg font-extrabold leading-snug text-text-strong">
              {copy.under14.title}
            </h1>
            <p className="mt-3 whitespace-pre-line text-control leading-relaxed text-text-muted">
              {copy.under14.body}
            </p>
          </div>
          <Link href={ROUTES.home} className={`mt-6 ${buttonClassName({ size: "lg", fullWidth: true })}`}>
            {copy.under14.homeLabel}
          </Link>
          <Link href={buildAgeCheckPath({ intent, next, notice })} className={`mt-2 ${quietLinkClass}`}>
            {copy.under14.retryLabel}
          </Link>
          <div className="mt-2 flex justify-center gap-4">
            <Link href={service.href} className={quietLinkClass}>
              {service.label}
            </Link>
            <Link href={privacy.href} className={quietLinkClass}>
              {privacy.label}
            </Link>
          </div>
        </ScreenCard>
      ) : (
        <ScreenCard labelledBy="age-check-title">
          <div className={styles.copyBlock}>
            <h1 id="age-check-title" className="text-title-lg font-extrabold leading-snug text-text-strong">
              {isSignup ? copy.signup.title : copy.title}
            </h1>
            <p className="mt-3 text-control leading-relaxed text-text-muted">
              {isSignup ? copy.signup.subtitle : copy.subtitle}
            </p>
          </div>
          {(isSignup ? signupNotice : confirmRequired ? copy.confirmRequiredNotice : null) ? (
            <p
              role="alert"
              className="mt-4 rounded-md border border-danger-border bg-danger-surface px-3 py-2 text-control leading-5 text-danger-strong"
            >
              {isSignup ? signupNotice : copy.confirmRequiredNotice}
            </p>
          ) : null}
          {isSignup ? (
            <SignupCheckForm next={next} notice={notice} initialError={signupError} className="mt-6" />
          ) : (
            <AgeCheckForm intent={intent} next={next} notice={notice} className="mt-6" />
          )}
          {isSignup && !confirmRequired && !verificationExpired ? (
            // Route Handler → 카카오로 나가는 전체 이동이라 next/link 를 쓰지 않는다.
            <a href={buildAlreadyMemberPath(next)} className={`mt-2 ${quietLinkClass}`}>
              {copy.alreadyMemberLabel}
            </a>
          ) : null}
        </ScreenCard>
      )}
    </CardScreenShell>
  );
}
