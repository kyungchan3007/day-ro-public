import Link from "next/link";

import { ROUTES } from "@/shared/config/routes";
import { surveyStatic } from "@/shared/static/survey";
import { buttonClassName } from "@dayro/ui";

/**
 * 베타 설문 종료 안내 (features/survey 조각, 2026-12-05 시안 승인 · #466).
 * 링크로 /survey 에 들어와도 설문 폼 대신 이 안내를 보여 준다. 구성은 예전 제출 완료 화면과 같다.
 */
export function SurveyClosed() {
  const copy = surveyStatic.closed;

  return (
    <section className="flex flex-col items-center px-5 pb-10 pt-28 text-center">
      <h1 className="text-title-lg font-extrabold leading-snug text-text-strong">{copy.title}</h1>
      <p className="mt-2.5 whitespace-pre-line text-control leading-relaxed text-text-muted">{copy.body}</p>
      <Link href={ROUTES.home} className={`mt-8 w-full max-w-xs ${buttonClassName({ variant: "secondary", size: "lg", fullWidth: true })}`}>
        {copy.homeLabel}
      </Link>
    </section>
  );
}
