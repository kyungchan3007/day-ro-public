"use client";

import { buttonClassName } from "@dayro/ui";
import { ROUTES } from "@/shared/config/routes";
import { errorStatic } from "@/shared/static/error";
import "@dayro/ui/font.css";
import "./globals.css";

/**
 * 루트 레이아웃까지 실패한 오류. 레이아웃을 대신하므로 html · body 를 직접 그린다.
 * error.tsx 처럼 화면 코드를 지연 로딩하면 청크 로드 실패(오프라인 · 배포 직후) 때 이 화면까지 함께 실패한다.
 * 그래서 마지막 안전망인 이곳은 청크에 기대지 않는 최소 카드(로고 · next/link 없음)로 둔다 — 문구 · 줄 배치는 같다.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const copy = errorStatic.error;
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {/* global-error 는 metadata 를 못 써서 title 을 직접 둔다. */}
        <title>{copy.metaTitle}</title>
        <main className="flex min-h-dvh flex-col items-center justify-center bg-frame px-5">
          <section
            aria-labelledby="global-error-title"
            className="w-full max-w-app rounded-xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8"
          >
            <h1 id="global-error-title" className="whitespace-nowrap text-title-lg font-extrabold leading-snug text-text-strong">
              {copy.title}
            </h1>
            <p className="mt-3 text-control leading-relaxed text-text-muted">
              {copy.lines.map((line) => (
                <span key={line} className="block whitespace-nowrap">
                  {line}
                </span>
              ))}
            </p>
            <button type="button" onClick={retry} className={`mt-6 ${buttonClassName({ size: "lg", fullWidth: true })}`}>
              {copy.retryLabel}
            </button>
            <a
              href={ROUTES.home}
              className="mt-2 flex min-h-11 items-center justify-center text-control text-text-muted underline focus-ring"
            >
              {copy.homeLabel}
            </a>
          </section>
        </main>
      </body>
    </html>
  );
}
