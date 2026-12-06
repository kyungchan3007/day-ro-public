import type { Metadata } from "next";

import { surveyStatic } from "@/shared/static/survey";
import { SurveyScreen } from "@/widgets/survey";

export const metadata: Metadata = {
  title: surveyStatic.metaTitle,
  // 링크로만 공유하는 설문이라 검색에 올리지 않는다.
  robots: { index: false },
};

export default function SurveyPage() {
  return <SurveyScreen />;
}
