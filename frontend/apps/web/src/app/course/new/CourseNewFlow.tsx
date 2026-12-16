"use client";

import dynamic from "next/dynamic";
import { SituationFlow, type SituationFlowProps } from "@/widgets/situation";

// 결과 · 지도 화면은 스텝 진행 시에만 필요해 지연 로드한다(/course/new 초기 번들 분리, 지도는 @dnd-kit · 카카오맵 의존).
// 위젯끼리 import 하지 않도록 이 조합 파일이 두 화면을 골라 상황입력 흐름에 넣는다. ssr 기본값 유지 → 직접 진입 시 SSR 보존.
const CourseResultScreen = dynamic(() =>
  import("@/widgets/course-result").then((m) => m.CourseResultScreen),
);
// 확정 코스 단계: 지도. (3초 뒤 베타 설문 시트는 베타 종료로 제거, 2026-12-05 #466)
const CourseMapScreen = dynamic(() =>
  import("@/widgets/course-map").then((m) => m.CourseMapScreen),
);

type CourseNewFlowProps = Omit<SituationFlowProps, "ResultScreen" | "CourseScreen">;

/** 코스 생성 라우트 조합 — 상황입력 흐름 + 결과 · 지도 화면. */
export function CourseNewFlow(props: CourseNewFlowProps) {
  return <SituationFlow {...props} ResultScreen={CourseResultScreen} CourseScreen={CourseMapScreen} />;
}
