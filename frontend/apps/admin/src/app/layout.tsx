import type { Metadata } from "next";
// 기본 글꼴 Pretendard(web · admin 공용) — 글꼴 이름은 @dayro/ui/theme.css --font-sans(body 의 font-sans)
import "@dayro/ui/font.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dayro 어드민",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
