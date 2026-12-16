import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronRightIcon, TrashIcon } from "@dayro/ui";
import { savedStatic } from "@/shared/static/saved";
import type { SavedCardRemoval } from "../model/saved-list-motion";
import { SavedCourseTrail } from "./SavedCourseTrail";
import styles from "./css/SavedCourseCard.module.css";

export interface SavedCourseCardProps {
  /** 상세 화면 경로. */
  href: string;
  name: string;
  desc?: string;
  /** 장소 수 — 체크포인트 원 개수 · "n곳". */
  placeCount: number;
  /** "n곳" 뒤 정보 "역삼동 · 2026.08.07 저장". */
  meta: string;
  /** 체크포인트 원이 찍히기 시작하는 순서(70ms 단위, `trailStartStep`). */
  trailStart: number;
  /** 삭제 중 움직임(접힘 · 올라옴). */
  removal?: SavedCardRemoval;
  /** 지워지는 카드 높이 + 사이(px) — 아래 카드가 이만큼 올라온다. */
  removalShift?: number;
  /** 있으면 삭제 버튼을 렌더한다. 클릭 시 상위가 확인 모달을 연다(상태는 상위 훅 소유). */
  onRequestDelete?: () => void;
  /** 상세로 갈 기미(누름 · 포커스)가 보이면 호출. 상위가 다음 화면 리소스를 미리 받는다(#489). */
  onNavigateIntent?: () => void;
}

/**
 * 찜한 코스 카드 (features/saved 조각, 시안 16 `.ss .cd`).
 *
 * 코스명 · 한 줄 설명 + 점선 아래 체크포인트 원 · "n곳 · 동네 · 저장일" 한 줄 + ›. 눌러서 상세로 이동한다.
 * 삭제 버튼은 Link 바깥의 형제로 두어 중첩 인터랙션을 피한다. 이 컴포넌트는
 * 상태를 갖지 않고, 삭제 클릭을 `onRequestDelete`로 위임만 한다.
 */
export function SavedCourseCard({
  href,
  name,
  desc,
  placeCount,
  meta,
  trailStart,
  removal,
  removalShift = 0,
  onRequestDelete,
  onNavigateIntent,
}: SavedCourseCardProps) {
  return (
    <div
      className={styles.item}
      data-removal={removal}
      style={{ "--collapse-shift": `${removalShift}px` } as CSSProperties}
    >
      <Link
        href={href}
        onPointerDown={onNavigateIntent}
        onFocus={onNavigateIntent}
        className={`${styles.card} focus-ring`}
      >
        <p className={styles.title}>{name}</p>
        {desc ? <p className={styles.desc}>{desc}</p> : null}
        <span className={styles.foot}>
          <SavedCourseTrail count={placeCount} startStep={trailStart} />
          <span className={styles.meta}>
            <strong>{savedStatic.list.placeCount(placeCount)}</strong>
            {` · ${meta}`}
          </span>
          <ChevronRightIcon size={18} className={styles.chevron} aria-hidden="true" />
        </span>
      </Link>
      {onRequestDelete ? (
        <button
          type="button"
          aria-label={`${name} 삭제`}
          onClick={onRequestDelete}
          className={`${styles.delete} focus-ring`}
        >
          <TrashIcon size={18} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
