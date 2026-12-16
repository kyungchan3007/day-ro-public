import type { SituationAnswers } from "@/entities/course";
import { SwapText } from "@/shared/ui/motion";

import { getSituationLoadingCopy } from "../../model/generation/loading-status";
import styles from "./css/SituationLoadingStatus.module.css";

export interface SituationLoadingStatusProps {
  /** 완성 여부(만드는 중 화면은 마지막 핀이 꽂힌 때). */
  ready: boolean;
  /** 고른 조건. 생성 중 문구에 동네 · 목적을 넣는다. */
  answers?: SituationAnswers;
  className?: string;
}

/**
 * situation-loading-status : 코스 만드는 중 안내 문구 (QA #22 · issue #203, 개편 D-50 · D-51 시안 12).
 *
 * 왼쪽 정렬 큰 제목 + 설명. 완성되면 만드는 중 문구는 위로 사라지고 완성 문구가 아래서 올라온다(모션 규칙 B).
 * 두 문구를 한 칸에 겹쳐 더 높은 쪽만큼 자리를 잡아 아래 칩 · 퀴즈가 밀리지 않는다.
 * 보이는 글자는 읽기 프로그램에서 숨기고, 지금 문구만 role="status" 숨은 줄로 읽힌다(바뀌면 알림).
 */
export function SituationLoadingStatus({ ready, answers, className }: SituationLoadingStatusProps) {
  const pending = getSituationLoadingCopy(false, answers);
  const done = getSituationLoadingCopy(true, answers);
  const current = ready ? done : pending;

  return (
    <div className={className}>
      <p role="status" aria-live="polite" className="sr-only">
        {current.title} {current.description}
      </p>
      <div aria-hidden="true">
        <SwapText
          distance="6px"
          activeKey={ready ? "done" : "pending"}
          items={[pending, done].map((copy, index) => ({
            key: index === 0 ? "pending" : "done",
            content: (
              <>
                <span className={styles.title}>{copy.title}</span>
                <span className={styles.description}>{copy.description}</span>
              </>
            ),
          }))}
          className={styles.swap}
        />
      </div>
    </div>
  );
}
