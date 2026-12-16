import { CheckIcon, ConfirmDialog } from "@dayro/ui";

export interface DoneDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 줄바꿈(\n)은 그대로 보인다. */
  body: string;
  confirmLabel: string;
  /** 체크 색. 기본 초록(success), 문의 접수는 먹색(strong, 시안 22). */
  tone?: "success" | "strong";
}

const checkToneClass = {
  success: "text-success",
  strong: "text-text-strong",
} as const;

/** 요청이 끝났음을 알리는 확인 창 — 체크 아이콘 + 확인 버튼 하나. 확인 · 바깥 닫기 모두 onClose. */
export function DoneDialog({ open, onClose, title, body, confirmLabel, tone = "success" }: DoneDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      icon={<CheckIcon size={22} className={checkToneClass[tone]} />}
      title={title}
      body={<span className="whitespace-pre-line">{body}</span>}
      confirmLabel={confirmLabel}
      onConfirm={onClose}
    />
  );
}
