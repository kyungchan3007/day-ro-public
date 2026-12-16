import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  buildAgeCheckPassPath,
  buildUnder14NoticePathFor,
  needsAgeCheck,
  parseAgeCheckIntent,
  parseAgeCheckNotice,
  parseAgeCheckStep,
  parseSignupCheckError,
  readAgeCheckSignals,
  sanitizeLoginNextPath,
} from "@/features/auth/routing";
import { authStatic } from "@/shared/static/auth";
import { AgeCheckScreen } from "@/widgets/auth";

export const metadata: Metadata = {
  title: authStatic.ageCheck.metaTitle,
  robots: { index: false },
};

interface AgeCheckPageProps {
  searchParams?: Promise<{
    intent?: string;
    next?: string;
    result?: string;
    step?: string;
    notice?: string;
    error?: string;
  }>;
}

/**
 * 만 14세 확인 (issue #324 · #515). 둘러보기 · 카카오 로그인 · `/course/new` 직접 진입이 공통으로 쓴다.
 * 이미 확인했으면(만 14세 미만 표시 포함) 바로 넘기되, 안내 상태는 자동 이동보다 우선한다(거절 반복 · 안내 유실 방지).
 */
export default async function AgeCheckPage({ searchParams }: AgeCheckPageProps) {
  const params = await searchParams;
  const intent = parseAgeCheckIntent(params?.intent);
  const next = sanitizeLoginNextPath(params?.next);
  const isUnder14 = params?.result === "under14";
  const notice = parseAgeCheckNotice(params?.notice);
  const confirmRequired = notice === "confirm_required";
  const verificationExpired = notice === "verification_expired";
  // 둘러보기 "네" 다음 생년월일 단계(issue #515 D-01). 가입 확인과 같은 오류 코드를 받는다.
  const step = intent === "browse" ? parseAgeCheckStep(params?.step) : undefined;
  const signupError = intent === "login" || step ? parseSignupCheckError(params?.error) : undefined;

  const signals = readAgeCheckSignals(await cookies());
  // 미만 표시가 있으면 안내 말고는 보여 주지 않는다 — notice · error 주소로 가입 확인 폼에 다시 들어오는 길을 막는다(issue #530 D-04).
  if (!isUnder14 && signals.hasUnder14) {
    redirect(buildUnder14NoticePathFor(intent, next));
  }

  if (!isUnder14 && !notice && !signupError && !needsAgeCheck(signals)) {
    redirect(buildAgeCheckPassPath(intent, next));
  }

  return (
    <AgeCheckScreen
      intent={intent}
      next={next ?? undefined}
      isUnder14={isUnder14}
      step={step}
      confirmRequired={confirmRequired}
      verificationExpired={verificationExpired}
      signupError={signupError}
    />
  );
}
