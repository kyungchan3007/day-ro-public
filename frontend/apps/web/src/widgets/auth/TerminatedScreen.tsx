import Link from "next/link";
import type { ReactNode } from "react";

import { authStatic } from "@/shared/static/auth";
import { buttonClassName } from "@dayro/ui";
import { CardScreenShell, ScreenCard } from "@/shared/ui/layout";

import styles from "./css/LoginScreen.module.css";
import { ROUTES } from "@/shared/config/routes";

/**
 * 이용계약 해지 안내 화면 (widgets/auth, 이용약관 제8조, issue #391 PR4).
 * 만 14세 미만 안내와 같은 카드 골격. 해지 응답에는 사유가 없어 일반 문구를 쓴다.
 * 쿠키 · 브라우저 저장값 정리와 이 화면으로의 이동은 Route Handler · 훅이 맡는다.
 */
export function TerminatedScreen({ children }: { children?: ReactNode }) {
  const { contactHref, terminated: copy } = authStatic.termination;

  return (
    <CardScreenShell>
      <ScreenCard labelledBy="terminated-title">
        <div className={styles.copyBlock}>
          <h1 id="terminated-title" className="text-title-lg font-extrabold leading-snug text-text-strong">
            {copy.title}
          </h1>
          <p className="mt-3 whitespace-pre-line text-control leading-relaxed text-text-muted">{copy.body}</p>
        </div>
        <Link href={contactHref} className={`mt-6 ${buttonClassName({ size: "lg", fullWidth: true })}`}>
          {copy.contactLabel}
        </Link>
        <Link
          href={ROUTES.home}
          className="mt-2 flex min-h-11 items-center justify-center text-control text-text-muted underline focus-ring"
        >
          {copy.homeLabel}
        </Link>
      </ScreenCard>
      {/* 브라우저 저장값 정리 같은 화면 없는 동작을 붙이는 자리(로직은 features 훅). */}
      {children}
    </CardScreenShell>
  );
}
