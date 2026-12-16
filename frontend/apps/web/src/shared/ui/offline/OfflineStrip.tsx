"use client";

import { WifiOffIcon } from "@dayro/ui";
import { networkStatic } from "@/shared/static/network";
import { useOnlineStatus } from "./useOnlineStatus";
import styles from "./css/OfflineStrip.module.css";

/**
 * 네트워크 끊김 띠 (시안 30 ② · issue #544).
 * 헤더 바로 아래 미색 띠 "인터넷 연결이 끊겼어요" — 끊긴 동안만 펼쳐지고 다시 연결되면 접힌다(240ms 감속).
 * 접힘 모션을 위해 늘 그려 두고, 연결된 동안은 높이 0 · 보조기기에서 숨긴다.
 */
export function OfflineStrip() {
  const online = useOnlineStatus();

  return (
    <div className={styles.wrap} data-offline={!online} aria-hidden={online}>
      <div className={styles.clip}>
        <p className={styles.strip} role="status">
          <WifiOffIcon size={16} strokeWidth={2} />
          {networkStatic.strip}
        </p>
      </div>
    </div>
  );
}
