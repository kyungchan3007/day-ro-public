"use client";

import dynamic from "next/dynamic";

import { ROUTES } from "@/shared/config/routes";
import { goBack } from "@/shared/lib/go-back";
import { errorStatic } from "@/shared/static/error";

// error · global-error 는 모든 화면 첫 번들에 실린다. 화면 코드를 바로 import 하면
// 모든 화면이 압축 기준 약 5KB 커져(번들 예산 초과) 오류가 났을 때만 불러온다.
const StatusScreen = dynamic(() => import("@/widgets/error").then((m) => m.StatusScreen));

/** 화면 단위 렌더 오류. 루트 레이아웃은 살아 있고 이 화면이 페이지 자리를 대신한다. 주 동작은 돌아가기. */
export default function ErrorPage() {
  const copy = errorStatic.error;
  return (
    <StatusScreen
      title={copy.title}
      lines={copy.lines}
      homeLabel={copy.homeLabel}
      action={{ label: copy.backLabel, onClick: () => goBack(ROUTES.home) }}
    />
  );
}
