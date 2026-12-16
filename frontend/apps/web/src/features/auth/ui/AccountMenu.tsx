"use client";

import { Avatar, ConfirmDialog, BookmarkIcon, UserIcon, MenuItem } from "@dayro/ui";
import { SideMenu, SiteLegalLinks } from "@/shared/ui/layout";
import { siteStatic } from "@/shared/static/site";
import { useAccountMenu } from "../hooks/useAccountMenu";
import { LogoutButton } from "./LogoutButton";

import styles from "./css/AccountMenu.module.css";
import { ROUTES } from "@/shared/config/routes";
import { failureMessageFor } from "@/shared/api/network-failure";

export interface AccountMenuProps {
  /**
   * 메뉴 "로그인" · 로그아웃으로 로그인 화면에 떠나기 직전에 호출한다(QA #21, issue #181).
   * 화면이 이어서 복원할 상태를 맡길 때 쓴다(예: 상황입력 흐름 스냅샷 인계).
   */
  onBeforeLogin?: () => void;
}

/**
 * 계정 메뉴 (features/auth).
 *
 * 네비게이션 셸(shared/ui SideMenu)에 auth 도메인 내용을 주입한다.
 *   - 프로필(placeholder) + 내 정보 + 로그아웃.
 *   - 껍데기(드로어/열닫힘)는 SideMenu 가, 도메인 내용/로직은 이 슬라이스가 담당.
 *
 * 로그아웃은 확인 모달(공용 ConfirmDialog) → useLogout 훅으로 BFF 호출·라우팅을 위임한다.
 * 로그인은 현재 화면을 복귀 주소(next)로 넘겨, 로그인 후 같은 화면으로 돌아오게 한다.
 * 진행 상태/에러 문구만 이 컴포넌트가 렌더하고, 세션 로직은 훅/api 가 담당한다.
 */
export function AccountMenu({ onBeforeLogin }: AccountMenuProps = {}) {
  const {
    menu,
    authenticated,
    loading,
    menuOpen,
    confirmOpen,
    pending,
    error,
    setMenuOpen,
    closeConfirm,
    openLogoutConfirm,
    logout,
    profileName,
    avatarInitial,
    goLogin,
  } = useAccountMenu({ onBeforeLogin });
  const { logout: logoutCopy } = menu;

  return (
    <SideMenu
      open={menuOpen}
      onOpenChange={setMenuOpen}
      triggerLabel="메뉴"
      title="계정 메뉴"
    >
      <div className={styles.profileRow}>
        <Avatar initial={avatarInitial} size="md" />
        <p className="text-body-lg leading-6 font-bold text-text-strong">{profileName}</p>
      </div>

      <div className={styles.divider} />

      <nav aria-label="계정 메뉴 항목">
        <ul>
          {loading ? (
            <li className="px-3 py-2 text-control leading-5 text-text-muted">계정 정보를 불러오는 중…</li>
          ) : authenticated ? (
            <>
              <li>
                <MenuItem
                  href={ROUTES.saved}
                  icon={<BookmarkIcon size={18} className="text-text-muted" />}
                  label={menu.savedCourses}
                />
              </li>
              <li>
                <MenuItem
                  href={ROUTES.mypage}
                  icon={<UserIcon size={18} className="text-text-muted" />}
                  label={menu.myInfo}
                />
              </li>
            </>
          ) : (
            // 비회원 로그인은 구분선 바로 아래 첫 줄(issue #553, 맨 아래에서 옮김).
            <li>
              <MenuItem
                href={ROUTES.login}
                onClick={goLogin}
                icon={<UserIcon size={18} className="text-text-muted" />}
                label={menu.login}
              />
            </li>
          )}
        </ul>
      </nav>

      <div className={styles.spacer} />

      {!loading && authenticated ? <LogoutButton onClick={openLogoutConfirm} /> : null}

      {/* 정책 링크 · 저작권 — 모바일 홈은 푸터 대신 여기서 본다(2026-12-12) */}
      <div className={styles.legal}>
        <SiteLegalLinks links={siteStatic.footer.links} />
        <p className="text-meta text-text-muted">{siteStatic.footer.copyright}</p>
      </div>

      {authenticated ? (
        <ConfirmDialog
          open={confirmOpen}
          onClose={closeConfirm}
          pending={pending}
          title={logoutCopy.title}
          body={
            error ? (
              <span className={styles.errorText}>{failureMessageFor(logoutCopy.error)}</span>
            ) : undefined
          }
          cancelLabel={logoutCopy.cancel}
          confirmLabel={pending ? logoutCopy.pending : logoutCopy.confirm}
          onConfirm={logout}
        />
      ) : null}
    </SideMenu>
  );
}
