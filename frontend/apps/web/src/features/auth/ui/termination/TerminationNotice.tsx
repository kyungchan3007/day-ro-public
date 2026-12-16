"use client";

import { useTerminationNotice } from "../../hooks/termination/useTerminationNotice";
import dynamic from "next/dynamic";

const TerminationNoticeDialog = dynamic(() => import("./TerminationNoticeDialog").then((module) => module.TerminationNoticeDialog));

/** 렌더 조각과 상태 훅을 연결하는 공통 인증 경계. */
export function TerminationNotice() {
  const props = useTerminationNotice();
  return props.open ? <TerminationNoticeDialog {...props} /> : null;
}
