import { IconBase, type IconProps } from "./Icon";

/* 이동수단 ---------------------------------------------------------------- */

export function WalkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="13" cy="4" r="1.6" />
      <path d="M12.5 8 10 10l-1.5 4M12.5 8l2.5 1.5 2 1M12.5 8l-.5 6 2.5 4M10 14l-2 5" />
    </IconBase>
  );
}

export function SubwayIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="6" y="3" width="12" height="14" rx="3" />
      <path d="M6 12h12M9.5 20l-1.5 1.5M14.5 20l1.5 1.5" />
      <circle cx="9" cy="14.5" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="15" cy="14.5" r="0.6" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function BusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="5" y="4" width="14" height="13" rx="2.5" />
      <path d="M5 11h14M8 20l-1 1.5M16 20l1 1.5" />
      <circle cx="8.5" cy="14.5" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14.5" r="0.6" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function CarIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 13l1.5-5A2 2 0 0 1 7.4 6.6h9.2A2 2 0 0 1 18.5 8L20 13M4 13h16v4a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4Z" />
      <circle cx="7.5" cy="15.5" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="15.5" r="0.6" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

/* 목적 -------------------------------------------------------------------- */

export function HeartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 20.5C12 20.5 4 15.5 4 9.5A4.5 4.5 0 0 1 12 6.8A4.5 4.5 0 0 1 20 9.5C20 15.5 12 20.5 12 20.5Z" />
    </IconBase>
  );
}

export function CoffeeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 8h12v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Z" />
      <path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 2.6c-.6.8-.6 1.6 0 2.4M11.5 2.6c-.6.8-.6 1.6 0 2.4" />
      <path d="M4 20.5h14" />
    </IconBase>
  );
}

export function SmileIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14a4 4 0 0 0 7 0" />
      <circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="0.8" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 12v7.5a.5.5 0 0 0 .5.5h15a.5.5 0 0 0 .5-.5V12" />
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v12" />
      <path d="M12 8s-1-4-3.3-3.5A1.8 1.8 0 0 0 8.5 8" />
      <path d="M12 8s1-4 3.3-3.5A1.8 1.8 0 0 1 15.5 8" />
    </IconBase>
  );
}

/* 정보/메타 --------------------------------------------------------------- */

export function ClockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 1.5" />
    </IconBase>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </IconBase>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11v5M12 8h.01" />
    </IconBase>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />
    </IconBase>
  );
}

export function BookmarkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.8L6 20V5.5a1 1 0 0 1 1-1Z" />
    </IconBase>
  );
}

/* 방향/액션 --------------------------------------------------------------- */

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 9l6 6 6-6" />
    </IconBase>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 15l6-6 6 6" />
    </IconBase>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 6l6 6-6 6" />
    </IconBase>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M15 5l-7 7 7 7M8 12h11" />
    </IconBase>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5M5 18h14" />
    </IconBase>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 8a8 8 0 1 0 1.5 6M20 4v4h-4" />
    </IconBase>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </IconBase>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </IconBase>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M10 11v6M14 11v6" />
    </IconBase>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.8-3.8" />
    </IconBase>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 6L9 17l-5-5" />
    </IconBase>
  );
}

export function AlertCircleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16h.01" />
    </IconBase>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.6-4 5-6 8-6s6.4 2 8 6" />
    </IconBase>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </IconBase>
  );
}

/* 수량 ------------------------------------------------------------------- */

/** 줄이기(−). 장소 수 스테퍼 등(issue #247). */
export function MinusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 12h15" />
    </IconBase>
  );
}

/** 늘리기(+). 장소 수 스테퍼 등(issue #247). */
export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 12h15M12 4.5v15" />
    </IconBase>
  );
}

/** 반려견 발바닥. 반려견 동반 가능 배지(issue #312). */
export function PawIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="6.5" cy="10" r="1.6" />
      <circle cx="9.6" cy="6.4" r="1.7" />
      <circle cx="14.4" cy="6.4" r="1.7" />
      <circle cx="17.5" cy="10" r="1.6" />
      <path d="M12 12c-2.6 0-5 2.9-5 5.2 0 1.5 1.1 2.3 2.4 2.3 1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c1.3 0 2.4-.8 2.4-2.3 0-2.3-2.4-5.2-5-5.2Z" />
    </IconBase>
  );
}

/** 보내기 화살표. 확정 코스 "경로 안내 시작"(시안 14). */
export function NavigateIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3 11l18-8-8 18-2-8z" />
    </IconBase>
  );
}

/** 편지 봉투. FAQ 문의하기 버튼 · 문의 안내 상자(시안 22). */
export function MailIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
    </IconBase>
  );
}

/** 빗금 친 와이파이. 네트워크 끊김 띠 · 끊김 화면(시안 30). */
export function WifiOffIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.18-2.65M19 12.86a10 10 0 0 0-2.01-1.42M5 12.86a10 10 0 0 1 5.17-2.69M22 8.82a15 15 0 0 0-11.29-3.76M2 2l20 20" />
    </IconBase>
  );
}

/** 사슬 고리. 공유 시트 "링크 복사"(시안 17). */
export function LinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </IconBase>
  );
}

/** 위로 내보내기. 공유 시트 "다른 앱으로 공유"(시안 17). */
export function ShareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </IconBase>
  );
}

/** 양방향 되돌림. 목록 "원래 순서로"(시안 17). */
export function ResetOrderIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4" />
    </IconBase>
  );
}
