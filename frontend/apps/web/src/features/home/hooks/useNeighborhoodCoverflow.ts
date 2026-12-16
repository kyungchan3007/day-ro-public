"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/shared/ui/motion";

import { createImageHandlers } from "../model/coverflow-image-handlers";

/** 승인 시안 cf-snap 간격(px). 스크롤 230px 마다 한 동네. */
export const COVERFLOW_STEP = 230;
/** 1위 위에 붙이는 칸 수: 위로 5 → 4 → 3 → 2 → 1위 한 바퀴. CSS --cf-lead 와 한 쌍. */
export const COVERFLOW_LEAD = 5;
/** 위쪽 한 바퀴 맨 위로 보는 여유(px). 이 안에 닿으면 처음 자리로 옮긴다. */
const RECENTER_SLACK_PX = 2;
/** 안내 문구가 떠 있는 시간(ms). */
const NOTICE_MS = 1400;
/** 처음부터 이만큼(ms) 지나도 못 받았으면 안내에 3D 지도핀이 둥실. */
const NOTICE_LONG_MS = 500;
/** 막힌 스크롤 반응 사이 최소 간격(ms). 휠 한 번에 여러 번 흔들리지 않게. */
const BLOCK_GAP_MS = 350;
/** 이만큼(ms) 지나도 다 못 받으면(응답 없는 요청) 흐린 미리보기는 둔 채 막기를 푼다. */
export const LOADING_GIVE_UP_MS = 8000;

export interface CoverflowNotice {
  visible: boolean;
  long: boolean;
}

/**
 * 지금 커버플로우로 그려지는지. 지원 · 동작 줄이기 · 무대 높이 조건은 CSS 한 곳이 정하고(무대가 sticky),
 * 여기서는 그 결과만 읽는다 — 화면 회전 · 설정 변경도 바로 따라간다.
 */
function isLiveFlow(stage: HTMLElement | null): boolean {
  return !!stage && getComputedStyle(stage).position === "sticky";
}

/** index 번째 맞춤 자리에 딱 맞췄을 때의 스크롤 위치(px). scroll-padding 까지 반영한 실제 값. */
function snapTop(scroller: HTMLElement, section: HTMLElement, index: number) {
  const snap = section.querySelectorAll<HTMLElement>("[data-cf-snap]")[index];
  if (!snap) return 0;
  const padding = Number.parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
  return snap.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - padding;
}

/**
 * 홈 커버플로우 사진 로딩 상태 (D-71 B안).
 * - 사진마다 다 받았는지(onLoad · onError · 이미 캐시) 세어 카드에 `data-loaded` 로 넘긴다
 * - 다 받기 전에는(최대 8초) 동네 칸에서만 스크롤을 막고, 카드가 살짝 따라왔다 제자리 + 안내 1.4초
 *   (0.5초 넘으면 지도핀). 하단 버튼 · 링크는 그대로 눌린다. 동작 줄이기면 움직임 없이 안내만
 * - 1위 가운데에서 시작 · 아래로 2~5위 → 목적 카드 · 위로 5 → 4 → 3 → 2 → 1위 한 바퀴.
 *   하이드레이션 뒤 위에 5칸을 붙이고(`loop`) 그만큼 스크롤을 내린다(처음 그림은 1위 그대로라 깜빡이지 않음).
 *   한 바퀴 돌아 맨 위 1위에 닿는 즉시 같은 모습인 처음 자리로 옮긴다 — 다시 위로 5위, 아래로 2위 → 5위 → 목적 카드
 * - 가까운 사진 맞춤(scroll-snap)은 동네 칸 안에서만 — 아래 목적 · 약관 칸에서 되감기지 않게 끈다(D-35)
 * 카드 자세는 CSS 스크롤 연동이 맡는다(D-39). 이 훅은 그리기 밖의 상태만 다룬다.
 * @param options.count 카드 수(맞춤 · 막기 구간 길이).
 * @param options.photoCount 사진이 있는 카드 수. 사진 없는 카드(단색)는 기다리지 않는다.
 * @param options.flow 커버플로우(5장)로 그리는지. 아니면 세로 목록이라 막기 · 맞춤을 하지 않는다.
 * @param options.pending 동네 목록을 아직 받는 중인지(빈 카드). 받는 중에는 다 받지 않은 것으로 본다.
 */
export function useNeighborhoodCoverflow({
  count,
  photoCount,
  flow,
  pending = false,
}: {
  count: number;
  photoCount: number;
  flow: boolean;
  pending?: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState<ReadonlySet<number>>(() => new Set());
  const [gaveUp, setGaveUp] = useState(false);
  const [loop, setLoop] = useState(false);
  const loopShiftedRef = useRef(false);
  /** 위쪽 칸을 붙이기 직전, 1위 맞춤 자리에서 얼마나 내려와 있었는지(px). 붙인 뒤 같은 자세로 되돌리는 데 쓴다. */
  const preLoopOffsetRef = useRef(0);
  const [notice, setNotice] = useState<CoverflowNotice>({ visible: false, long: false });
  // 동네 목록을 받는 중(빈 카드)이어도 8초가 지나면 막기를 푼다. 목록이 오면 새 카드가 새로 센다.
  const allLoaded = gaveUp || (!pending && settled.size >= photoCount);

  // 순환 구간 붙이기: 커버플로우로 그려질 때만(받는 중 빈 카드는 아님 — 실제 카드로 바뀔 때 또 밀리지 않게).
  // 목록 모드(낮은 화면 · 동작 줄이기)로 시작했다가 회전 · 설정 변경으로 커버플로우가 되면 그때 붙인다.
  useLayoutEffect(() => {
    if (loop || !flow || pending) return;
    const section = sectionRef.current;
    const scroller = section?.closest("main");
    if (!section || !scroller) return;
    const tryLoop = () => {
      if (!isLiveFlow(stageRef.current)) return false;
      preLoopOffsetRef.current = scroller.scrollTop - snapTop(scroller, section, COVERFLOW_LEAD);
      setLoop(true);
      return true;
    };
    if (tryLoop()) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", tryLoop);
    motion.addEventListener("change", tryLoop);
    return () => {
      window.removeEventListener("resize", tryLoop);
      motion.removeEventListener("change", tryLoop);
    };
  }, [flow, pending, loop]);
  // 붙인 뒤 1위 맞춤 자리 기준으로 보던 자세 그대로 놓는다. 칠하기 전이라 보이지 않는다.
  // "더하기"가 아니라 "그 자리로": 위쪽 칸이 생기면 브라우저가 붙어 있던 맞춤 자리(1위)를 따라 스스로 내려 주기도 해서,
  // 더하면 두 번 내려가 5위 · 목적 카드까지 밀린다(2026-12-12 실제 화면에서 확인).
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const scroller = section?.closest("main");
    if (!loop || !section || !scroller || loopShiftedRef.current) return;
    loopShiftedRef.current = true;
    scroller.scrollTop = snapTop(scroller, section, COVERFLOW_LEAD) + preLoopOffsetRef.current;
  }, [loop]);

  // 5위 아래 빈칸 줄이기: 무대는 화면 높이라 가운데 카드 아래로 "아래 카드 자리"가 남는다(5위 아래엔 카드가 없음).
  // 그 높이(트랙 절반 - 카드 절반)만큼 다음 칸(목적)을 끌어올린다. 4위일 때도 목적 칸은 5위 카드보다 아래라 겹치지 않는다.
  useEffect(() => {
    const section = sectionRef.current;
    const track = shiftRef.current?.parentElement;
    const card = shiftRef.current?.firstElementChild;
    if (!section || !track || !(card instanceof HTMLElement)) return;
    const measure = () => {
      const tail = isLiveFlow(stageRef.current) ? Math.max(0, track.clientHeight / 2 - card.offsetHeight / 2) : 0;
      section.style.setProperty("--cf-tail", `${Math.round(tail)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(card);
    return () => {
      observer.disconnect();
      section.style.removeProperty("--cf-tail");
    };
  }, [flow, pending]);

  useEffect(() => {
    const timer = setTimeout(() => setGaveUp(true), LOADING_GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, []);
  // 스크롤 이벤트 안에서 최신 값을 읽는다(리스너를 다시 달지 않게).
  const allLoadedRef = useRef(allLoaded);
  const reducedRef = useRef(reduced);
  useEffect(() => {
    allLoadedRef.current = allLoaded;
    reducedRef.current = reduced;
  }, [allLoaded, reduced]);

  const settle = useCallback((index: number) => {
    setSettled((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));
  }, []);

  /** 사진 img 에 붙이는 값. 번호마다 같은 함수라 ref 는 붙을 때 한 번만 불리고, 같은 번호는 한 번만 센다(createImageHandlers). */
  const [imageProps] = useState(() => createImageHandlers(settle));

  useEffect(() => {
    const section = sectionRef.current;
    // 스크롤 칸은 AppShell 의 main (nav · 하단 바 사이).
    const scroller = section?.closest("main");
    if (!section || !scroller || !flow) return;
    const live = () => isLiveFlow(stageRef.current);

    const startedAt = performance.now();
    // 마지막 칸 = 1위 아래 4칸(5위)
    const lastIndexTop = () => snapTop(scroller, section, COVERFLOW_LEAD + count - 1);
    let noticeTimer: ReturnType<typeof setTimeout> | undefined;
    let lastBlock = 0;

    /**
     * 위쪽 한 바퀴의 맨 위(= 1위, 처음과 같은 모습)에 닿으면 멈추기를 기다리지 않고 바로 처음 자리로 옮긴다.
     * 여기 머문 채 아래로 내리면 위쪽 칸(2 → 5위)을 한 번 더 지나 5장이 반복돼 보이기 때문(2026-12-12 사용자 지적).
     * 스크롤 중 · 휠 · 터치 시작 때마다 확인한다 — 처음 위치 내리기가 빠졌어도 첫 입력에서 바로잡힌다.
     */
    const recenter = () => {
      if (!loop || scroller.scrollTop > snapTop(scroller, section, 0) + RECENTER_SLACK_PX) return;
      scroller.scrollTop += COVERFLOW_LEAD * COVERFLOW_STEP;
    };

    /** 5위에서 아래로 넘기면 맞춤을 먼저 끈다 — 켜 둔 채면 짧은 휠 · 스와이프가 5위로 되감겨 목적 카드로 못 내려간다. */
    const releaseAtEnd = (dir: number) => {
      if (dir > 0 && scroller.scrollTop >= lastIndexTop() - 1) scroller.style.scrollSnapType = "none";
    };

    const onScroll = () => {
      recenter();
      // 5위 아래로 지나면 끄고, 동네 칸 안(5위 위)으로 돌아오면 켠다. 그 사이(5위 근처)는 그대로 — 막 끈 맞춤이 짧은 이동에 다시 켜지지 않게.
      if (scroller.scrollTop > lastIndexTop() + 8) scroller.style.scrollSnapType = "none";
      else if (scroller.scrollTop < lastIndexTop() - 1) scroller.style.scrollSnapType = "";
    };

    /** 이 방향 스크롤이 동네 칸 안에서 일어나는지. */
    const inFlow = (dir: number) =>
      scroller.scrollTop < lastIndexTop() - 1 || (dir < 0 && scroller.scrollTop <= lastIndexTop());

    const block = (dir: number) => {
      const now = performance.now();
      if (now - lastBlock < BLOCK_GAP_MS) return;
      lastBlock = now;
      if (!reducedRef.current) {
        shiftRef.current?.animate(
          [
            { transform: "translateY(0)", easing: "ease-out" },
            { transform: `translateY(${-dir * 16}px)`, offset: 0.21, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
            { transform: "translateY(0)" },
          ],
          { duration: 570 },
        );
      }
      setNotice({ visible: true, long: now - startedAt > NOTICE_LONG_MS });
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => setNotice((prev) => ({ ...prev, visible: false })), NOTICE_MS);
    };

    const onWheel = (event: WheelEvent) => {
      recenter();
      const dir = event.deltaY > 0 ? 1 : -1;
      releaseAtEnd(dir);
      if (allLoadedRef.current || !inFlow(dir) || !live()) return;
      event.preventDefault();
      block(dir);
    };

    let touchY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      recenter();
      touchY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (touchY == null || y == null) return;
      const dir = touchY - y > 0 ? 1 : -1;
      releaseAtEnd(dir);
      if (allLoadedRef.current) return;
      if (!inFlow(dir) || !live()) return;
      event.preventDefault();
      block(dir);
      touchY = null;
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", onWheel, { passive: false });
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      clearTimeout(noticeTimer);
      scroller.style.scrollSnapType = "";
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchmove", onTouchMove);
    };
  }, [count, flow, loop]);

  // 다 받으면 안내를 바로 내린다.
  const visibleNotice = allLoaded ? { ...notice, visible: false } : notice;

  return {
    sectionRef,
    stageRef,
    shiftRef,
    imageProps,
    isLoaded: (index: number) => settled.has(index),
    allLoaded,
    loop,
    notice: visibleNotice,
  };
}
