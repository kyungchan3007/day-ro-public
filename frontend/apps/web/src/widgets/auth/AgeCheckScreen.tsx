import Link from "next/link";
import type { ReactNode } from "react";

import {
  AgeCheckForm,
  BrowseBirthDateForm,
  SignupCheckForm,
} from "@/features/auth";
import {
  buildAgeCheckBackPath,
  buildAlreadyMemberPath,
  buildUnder14ContinuePath,
  type AgeCheckIntent,
  type AgeCheckNotice,
  type AgeCheckStep,
  type SignupCheckError,
} from "@/features/auth/model/age-check";
import { ROUTES } from "@/shared/config/routes";
import { authStatic } from "@/shared/static/auth";
import { CardScreenShell, ScreenCard, quietLinkClass } from "@/shared/ui/layout";
import { BackButton, buttonClassName, cn } from "@dayro/ui";
import { LineRevealText, motionClass, motionOrder } from "@/shared/ui/motion";

import styles from "./css/LoginScreen.module.css";

export interface AgeCheckScreenProps {
  intent: AgeCheckIntent;
  /** 확인 후 돌아갈 내부 경로(서버 page 가 검증한 값). */
  next?: string;
  /** 만 14세 미만 안내(issue #515 D-06). 막는 화면이 아니라 "계속하기" 로 이어 간다. */
  isUnder14: boolean;
  /** 둘러보기 "네" 다음 생년월일 단계(issue #515 D-01). */
  step?: AgeCheckStep;
  /** 신규 회원이 확인값 없이 카카오를 거쳐 돌아온 경우. */
  confirmRequired: boolean;
  /** 생년월일 확인값을 들고 갔지만 만료로 거절된 경우(issue #391). */
  verificationExpired?: boolean;
  /** 가입 확인 · 둘러보기 생년월일 제출 오류(issue #391 · #515). */
  signupError?: SignupCheckError;
}


/** 공용 뒤로 버튼(36px)을 누르는 칸 44px 로(issue #528 D-75, 사용자 결정: 공용 ← 모양 그대로). */
const backButtonClass = "size-11";

/**
 * 만 14세 확인 화면 (widgets/auth, issue #324 · #515). 로그인 화면과 같은 골격(로고 + 흰 카드 · 가운데 제목)을 쓴다.
 * 2026-12-12 사용자 결정: 개편(D-32) 흰 화면 한 장 대신 예전 카드 모양으로 되돌림. 흐름(#515)은 그대로.
 * 단계: 둘러보기 질문(네 / 아니요) · 둘러보기 생년월일 · 가입 확인(생년월일 + 약관) · 만 14세 미만 안내.
 * 판단 · 이동은 app 과 Route Handler 가 맡고, 이 화면은 조각만 배치한다.
 * 모션(시안 26, issue #528): 제목 줄 가림 → 버튼 · 입력 칸 · 링크가 70ms 간격으로 6px 등장. 로고 · ‹ 이전은 고정.
 * ‹ 이전(D-75): 질문 → 첫 화면, 생년월일 → 질문, 가입 확인 → 로그인. 미만 안내는 ‹ 이전 없음 · 관리자 문의(issue #530).
 */
export function AgeCheckScreen({
  intent,
  next,
  isUnder14,
  step,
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
  // 로그인 진입은 가입 확인(생년월일 + 약관 동의), 둘러보기는 네 / 아니요 → 생년월일(issue #391 · #515).
  const isSignup = intent === "login";
  const isBirthDateStep = !isSignup && step === "birth_date";
  const signupNotice = verificationExpired
    ? copy.signup.verificationExpiredNotice
    : confirmRequired
      ? copy.signup.confirmRequiredNotice
      : null;
  const alertMessage = isSignup ? signupNotice : confirmRequired ? copy.confirmRequiredNotice : null;

  if (isUnder14) {
    return (
      // ‹ 이전 없음 — 미만 표시는 사용자가 지울 수 없다(issue #530 D-03).
      <AgeCheckCard title={copy.under14.title}>
        {/* 비회원으로 계속 — 주소의 둘러보기 시작 표시로 `/` 가 로그인 첫 화면 대신 홈을 보여 준다(#515 D-16). */}
        <Link
          href={buildUnder14ContinuePath(next)}
          className={cn("mt-6", buttonClassName({ size: "lg", fullWidth: true }), motionClass.softIn)}
          style={motionOrder(2)}
        >
          {copy.under14.continueLabel}
        </Link>
        {/* "다시 확인" 대신 관리자 문의(issue #530 D-04) — 만 14세 이상으로 바꾸는 길은 FAQ 문의하기로만. */}
        <Link
          href={ROUTES.faqContact}
          className={cn("mx-auto mt-2 w-fit", quietLinkClass, motionClass.softIn)}
          style={motionOrder(3)}
        >
          {copy.under14.contactLabel}
        </Link>
        <div className={cn("mt-2 flex justify-center gap-4", motionClass.softIn)} style={motionOrder(4)}>
          <Link href={service.href} className={quietLinkClass}>
            {service.label}
          </Link>
          <Link href={privacy.href} className={quietLinkClass}>
            {privacy.label}
          </Link>
        </div>
      </AgeCheckCard>
    );
  }

  return (
    <AgeCheckCard
      title={isSignup ? copy.signup.title : isBirthDateStep ? copy.birthDate.title : copy.title}
      back={
        <BackButton
          href={buildAgeCheckBackPath(intent, step, next)}
          ariaLabel={copy.backLabel}
          className={backButtonClass}
        />
      }
    >
      {alertMessage ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-danger-border bg-danger-surface px-3 py-2 text-control leading-5 text-danger-strong"
        >
          {alertMessage}
        </p>
      ) : null}
      {isSignup ? (
        <SignupCheckForm next={next} notice={notice} initialError={signupError} className="mt-6" />
      ) : isBirthDateStep ? (
        <BrowseBirthDateForm
          next={next}
          initialError={signupError === "agreement_required" ? undefined : signupError}
          className="mt-6"
        />
      ) : (
        <AgeCheckForm intent={intent} next={next} notice={notice} className="mt-6" />
      )}
      {isSignup && !confirmRequired && !verificationExpired ? (
        // Route Handler → 카카오로 나가는 전체 이동이라 next/link 를 쓰지 않는다.
        <a
          href={buildAlreadyMemberPath(next)}
          className={cn("mt-2", quietLinkClass, motionClass.softIn)}
          style={motionOrder(8)}
        >
          {copy.alreadyMemberLabel}
        </a>
      ) : null}
    </AgeCheckCard>
  );
}

interface AgeCheckCardProps {
  title: string;
  /** 화면 위 왼쪽 ‹ 이전(issue #528 D-75). 미만 안내는 없음(issue #530 D-03). */
  back?: ReactNode;
  children: ReactNode;
}

/** 로고 + 흰 카드, 가운데 정렬 제목(예전 나이 확인 · 로그인 골격). 부제는 두지 않는다(issue #515 D-11). */
function AgeCheckCard({ title, back, children }: AgeCheckCardProps) {
  return (
    <CardScreenShell back={back}>
      <ScreenCard labelledBy="age-check-title">
        <div className={styles.copyBlock}>
          <h1 id="age-check-title" className="break-keep text-title-lg font-extrabold leading-snug text-text-strong">
            <LineRevealText text={title} />
          </h1>
        </div>
        {children}
      </ScreenCard>
    </CardScreenShell>
  );
}
