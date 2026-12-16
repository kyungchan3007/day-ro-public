import { cn, HeartIcon, type ToastDisplay } from "@dayro/ui";
import styles from "./css/BottomToast.module.css";

/** 하단 알림 수명(ms) — CSS 등장 지연 200 + 머묾 · 사라짐 2400(시안 G `toast 2400ms` · delay 200ms). useToast duration 으로 넘긴다. */
export const BOTTOM_TOAST_MS = 2600;

export interface BottomToastProps {
  toast?: ToastDisplay;
  /** 성공 알림에 분홍 하트를 한 번 튀우며 채운다(시안 G 코스 저장 알림). */
  heartOnSuccess?: boolean;
  className?: string;
}

/**
 * 하단 행동 줄 바로 위 알림(시안 G 저장 · 수정 완료 · 공유 알림).
 * 부모(position: relative, 하단 줄 감싸개) 위 12px 에 붙어 아래에서 올라와 머문 뒤 위로 사라진다.
 * 그 밖의 화면 알림은 상단 `ToastViewport`(issue #194) 그대로.
 */
export function BottomToast({ toast, heartOnSuccess = false, className }: BottomToastProps) {
  if (!toast?.visible || !toast.message || !toast.variant) return null;
  return (
    <div role="status" aria-live="polite" className={cn(styles.toast, className)}>
      {heartOnSuccess && toast.variant === "success" ? (
        <span aria-hidden="true" className={styles.heart}>
          <HeartIcon size={18} />
        </span>
      ) : null}
      {toast.message}
    </div>
  );
}
