import { Button } from "@dayro/ui";
import { situationStatic } from "@/shared/static/situation";

import styles from "./css/CourseGenerateCta.module.css";

export interface CourseGenerateCtaProps {
  /** 완성 여부(마지막 핀까지 꽂힘). false 면 "코스 만드는 중" 로딩 버튼. */
  ready: boolean;
  /** 완성 뒤 결과 화면으로 이동. */
  onViewCourse?: () => void;
}

/**
 * course-generate-cta : 코스 만드는 중 하단 버튼 (features/situation, 시안 11 · 사용자 승인 2026-12-16).
 *
 * 로딩 중에는 회색 비활성 대신 연보라 "코스 만드는 중" + 돌아가는 스피너로 작업 중임을 분명히 보인다.
 * 완성되면 공용 보라 버튼("코스 보러 가기")으로 바뀌어 눌러서 결과로 간다(자동 이동 없음).
 * 로딩 버튼도 `<button disabled>` 라 자리 · 역할은 그대로다(라벨만 다름).
 */
export function CourseGenerateCta({ ready, onViewCourse }: CourseGenerateCtaProps) {
  if (!ready) {
    return (
      <button type="button" className={styles.making} disabled>
        <span className={styles.spinner} aria-hidden="true" />
        {situationStatic.loading.makingLabel}
      </button>
    );
  }

  return (
    <Button type="button" variant="primary" size="lg" fullWidth onClick={onViewCourse}>
      {situationStatic.loading.viewCourseLabel}
    </Button>
  );
}
