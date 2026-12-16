import Image from "next/image";
import Link from "next/link";
import { CardScreenShell, ScreenCard, quietLinkClass } from "@/shared/ui/layout";
import { ROUTES } from "@/shared/config/routes";
import { KakaoLoginForm } from "@/features/auth";
import { getLoginErrorMessage } from "@/features/auth";
import { LoginNoticeToast } from "@/features/auth";
import { authStatic } from "@/shared/static/auth";
import { LineRevealText, motionClass, motionOrder } from "@/shared/ui/motion";
import { cn } from "@dayro/ui";
import imgIntro from "./assets/img-intro.webp";
import styles from "./css/LoginScreen.module.css";

/**
 * 로그인 화면 (widgets/auth).
 *
 * 여러 조각(로고 + 카카오 버튼 + 약관 안내)을 하나의 진입 화면으로 조합한다.
 *   - 공용 카드 골격 CardScreenShell · ScreenCard 사용(AppShell 기반, 모바일 full / 640 상한).
 *   - 본문 영역 중앙에 카드 배치(수평·수직 중앙).
 *   - 정적 텍스트는 shared/static/auth 에서 가져오고 server component 로 SSR 렌더.
 *
 * feature 는 조각(KakaoLoginForm)만 제공하고, 화면 조합 책임은 widget 이 가진다.
 * 인증 로직은 포함하지 않는다(UI/UX 전용).
 *
 * 모션(시안 26 · 모션 규칙 H, issue #528): 제목 줄마다 줄 가림 → 부제 → 그림 한 번 떠오름 → 약관 안내 → 카카오 로그인.
 * 로고 · 오류 안내는 움직이지 않는다.
 */
/** 제목 두 줄(0 · 1) 뒤 등장 순서(70ms 단위, 시안 26). */
const MOTION = { subtitle: 3, image: 5, terms: 6, kakao: 7, home: 8 } as const;
export interface LoginScreenProps {
  /** 로그인 실패 코드. 고정 문구로만 매핑해 보여준다. */
  error?: string;
  notice?: string;
  /** 로그인 후 돌아갈 내부 경로(서버 page 가 검증한 값). 로그인 시작 요청에 함께 보낸다. */
  next?: string;
}

export function LoginScreen({ error, notice, next }: LoginScreenProps) {
  const { intro, kakaoButtonLabel, homeLabel, terms } = authStatic.login;
  const errorMessage = getLoginErrorMessage(error);

  return (
    <CardScreenShell>
      <ScreenCard labelledBy="login-title">
        <div className={styles.copyBlock}>
          <h1
            id="login-title"
            className="whitespace-pre-line text-title-lg font-extrabold leading-snug text-text-strong"
          >
            <LineRevealText text={intro.title} />
          </h1>
          <p
            className={cn("mt-3 whitespace-pre-line text-control leading-relaxed text-text-muted", motionClass.softIn)}
            style={motionOrder(MOTION.subtitle)}
          >
            {intro.subtitle}
          </p>
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-4 rounded-md border border-danger-border bg-danger-surface px-3 py-2 text-control leading-5 text-danger-strong"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className={cn(styles.introImageWrap, motionClass.floatIn)} style={motionOrder(MOTION.image)}>
          <Image src={imgIntro} alt="" width={300} height={231} priority />
        </div>

        <p className={cn(styles.terms, "text-meta leading-relaxed text-text-muted", motionClass.softIn)} style={motionOrder(MOTION.terms)}>
          {terms.prefix}
          <Link
            href={terms.service.href}
            className={`${styles.termsLink} underline`}
          >
            {terms.service.label}
            <br />
          </Link>
          {terms.separator}
          <Link
            href={terms.privacy.href}
            className={`${styles.termsLink} underline`}
          >
            {terms.privacy.label}
          </Link>
          {terms.suffix}
        </p>
      </ScreenCard>
      <div className={cn(styles.submitForm, motionClass.softIn)} style={motionOrder(MOTION.kakao)}>
        <KakaoLoginForm label={kakaoButtonLabel} next={next} />
      </div>
      {/* 홈으로(issue #530 D-07): `/` — 둘러보기 중이면 비회원 홈, 아니면 첫 화면. */}
      <Link
        href={ROUTES.home}
        className={cn("mx-auto mt-3 w-fit px-2", quietLinkClass, motionClass.softIn)}
        style={motionOrder(MOTION.home)}
      >
        {homeLabel}
      </Link>
      <LoginNoticeToast notice={notice} />
    </CardScreenShell>
  );
}
