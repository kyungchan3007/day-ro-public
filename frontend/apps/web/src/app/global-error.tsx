"use client";

import { buttonClassName, LOGO_HORIZONTAL_RATIO, logoHorizontalAsset } from "@dayro/ui";
import { ROUTES } from "@/shared/config/routes";
import { goBack } from "@/shared/lib/go-back";
import { errorStatic } from "@/shared/static/error";
import "@dayro/ui/font.css";
import "./globals.css";

/**
 * 루트 레이아웃까지 실패한 오류. 레이아웃을 대신하므로 html · body 를 직접 그린다.
 * error.tsx 처럼 화면 코드를 지연 로딩하면 청크 로드 실패(오프라인 · 배포 직후) 때 이 화면까지 함께 실패한다.
 * 그래서 마지막 안전망인 이곳은 지연 로딩 없이 로고 + 카드를 직접 그린다(next/link 없음) — 문구 · 줄 배치 · 모양은 같다.
 * 로고는 CardScreenShell 과 같은 가로 로고 · 높이 24 · 간격이지만 next/image 대신 <img>
 * (이 파일은 모든 화면 첫 번들에 실려 next/image 를 넣으면 화면마다 약 16KB 커진다). 주 동작은 돌아가기.
 */
export default function GlobalError() {
  const copy = errorStatic.error;
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {/* global-error 는 metadata 를 못 써서 title 을 직접 둔다. */}
        <title>{copy.metaTitle}</title>
        <main className="flex min-h-dvh flex-col items-center justify-center bg-frame px-4 py-4 sm:px-6">
          <div className="mb-5 flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image 는 모든 화면 번들을 키운다(위 주석) */}
            <img src={logoHorizontalAsset.src} alt="Dayro" height={24} width={Math.round(24 * LOGO_HORIZONTAL_RATIO)} />
          </div>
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
            <button
              type="button"
              onClick={() => goBack(ROUTES.home)}
              className={`mt-6 ${buttonClassName({ size: "lg", fullWidth: true })}`}
            >
              {copy.backLabel}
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
