import { AppShell } from "@/shared/ui";
import { SurveyClosed } from "@/features/survey";

/**
 * 베타 설문 화면 (widgets/survey). 메뉴에 노출하지 않고 링크로만 들어오는 페이지다.
 * 베타가 끝나 설문 폼 대신 종료 안내만 보여 준다(2026-12-05 #466).
 */
export function SurveyScreen() {
  return (
    <AppShell>
      <SurveyClosed />
    </AppShell>
  );
}
