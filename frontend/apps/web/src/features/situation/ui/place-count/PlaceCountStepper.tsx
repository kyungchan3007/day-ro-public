import { MinusIcon, PlusIcon, cn } from "@dayro/ui";
import { situationStatic } from "@/shared/static/situation";
import { motionClass } from "@/shared/ui/motion";

import { PLACE_COUNT_MAX } from "../../model/place-count";
import { PlaceCheckpoints } from "./PlaceCheckpoints";
import styles from "./css/PlaceCountStepper.module.css";

export interface PlaceCountStepperProps {
  count: number;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  className?: string;
}

const copy = situationStatic.placeCount;

/**
 * place-count-stepper : "몇 군데를 돌아볼까요?" 장소 수 카드 (QA #9 · issue #247 · 개편 D-44 · D-45 시안 08).
 * 테두리 카드 왼쪽에 질문 + 체크포인트 원, 오른쪽에 − 값 +. 값이 바뀌면 숫자가 굴러 바뀌고 원이 보라로 채워진다.
 * 상태는 `usePlaceCountStep` 이 맡고 여기서는 바인딩만 한다.
 */
export function PlaceCountStepper({
  count,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
  className,
}: PlaceCountStepperProps) {
  return (
    <section aria-labelledby="place-count-title" className={cn(styles.card, className)}>
      <div className={styles.text}>
        <h2 id="place-count-title" className="text-body leading-6 font-semibold tracking-tight text-text-strong">
          {copy.title}
        </h2>
        <p className="mt-0.5 text-label leading-5 text-text-subtle">{copy.description}</p>
        <PlaceCheckpoints count={count} max={PLACE_COUNT_MAX} className={styles.checkpoints} />
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          aria-label={copy.decreaseLabel}
          disabled={!canDecrease}
          onClick={onDecrease}
          className={styles.stepButton}
        >
          <MinusIcon size={16} strokeWidth={2.5} />
        </button>
        {/* output = 상태(role=status) — 바뀐 값을 "장소 N곳" 한 덩어리로 읽는다. 숫자는 굴러 바뀜(D-45) */}
        <output
          aria-live="polite"
          aria-atomic="true"
          className={cn(styles.value, "text-headline font-bold tabular-nums")}
        >
          <span className="sr-only">{copy.valuePrefix} </span>
          <span className={motionClass.rollBox}>
            <span key={count} className={motionClass.rollIn}>
              {count}
            </span>
          </span>
          <span className={styles.unit}>{copy.unit}</span>
        </output>
        <button
          type="button"
          aria-label={copy.increaseLabel}
          disabled={!canIncrease}
          onClick={onIncrease}
          className={styles.stepButton}
        >
          <PlusIcon size={16} strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
}
