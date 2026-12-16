"use client";

import type { ReactNode } from "react";

import { ChevronRightIcon, cn, LinkIcon, ShareIcon } from "@dayro/ui";
import { BottomSheet } from "@/shared/ui/sheet";
import { motionClass } from "@/shared/ui/motion";
import { savedStatic } from "@/shared/static/saved";
import styles from "./css/ShareOptionsSheet.module.css";

export interface ShareOptionsSheetProps {
  open: boolean;
  /** 시스템 공유(다른 앱으로 공유)를 보여줄지. 지원하지 않는 브라우저면 숨긴다. */
  canSystemShare: boolean;
  onClose: () => void;
  onCopyLink: () => void;
  onSystemShare: () => void;
}

/**
 * share-options-sheet : 길안내 공유 방법 바텀시트 (features/saved UI 조각, QA #12 · #19, 시안 17 `.sh`).
 *
 * 왼쪽 제목 + 닫기, 아래 "받는 사람은 네이버 지도 길찾기로 열려요", 아이콘 달린 테두리 줄
 * "링크 복사" · "다른 앱으로 공유"(시스템 공유, 모바일에서 카카오톡 포함) 중 고르게 한다.
 * 실제 복사 · 공유 · 토스트는 상위 훅(useCourseShareActions)이 담당하고, 이 컴포넌트는 선택만 받는다.
 * 시트 껍데기 · 제어(ESC · 바깥 클릭 닫기 · 포커스 복귀 · 열기 닫기 모션 G)는 공용 `BottomSheet` 가 맡는다(issue #192 · #227).
 */
export function ShareOptionsSheet({
  open,
  canSystemShare,
  onClose,
  onCopyLink,
  onSystemShare,
}: ShareOptionsSheetProps) {
  const copy = savedStatic.shareSheet;

  return (
    <BottomSheet open={open} onClose={onClose} title={copy.title} header="start" closeLabel={copy.close}>
      <p className={styles.subtitle}>{copy.subtitle}</p>
      <ul className={styles.options}>
        <li>
          <ShareOption icon={<LinkIcon size={18} />} label={copy.copyLink} onClick={onCopyLink} />
        </li>
        {canSystemShare ? (
          <li>
            <ShareOption icon={<ShareIcon size={18} />} label={copy.systemShare} onClick={onSystemShare} />
          </li>
        ) : null}
      </ul>
    </BottomSheet>
  );
}

function ShareOption({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" className={cn(styles.option, motionClass.pressable, "focus-ring")} onClick={onClick}>
      <span aria-hidden="true" className={styles.icon}>
        {icon}
      </span>
      {label}
      <ChevronRightIcon size={18} aria-hidden="true" className={styles.chevron} />
    </button>
  );
}
