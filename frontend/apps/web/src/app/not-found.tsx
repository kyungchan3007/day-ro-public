import type { Metadata } from "next";

import { errorStatic } from "@/shared/static/error";
import { StatusScreen } from "@/widgets/error";

export const metadata: Metadata = {
  title: errorStatic.notFound.metaTitle,
  robots: { index: false },
};

/** 없는 주소 (404). Next 기본 영문 화면 대신 한국어 카드 화면. */
export default function NotFound() {
  const copy = errorStatic.notFound;
  return <StatusScreen title={copy.title} lines={copy.lines} homeLabel={copy.homeLabel} />;
}
