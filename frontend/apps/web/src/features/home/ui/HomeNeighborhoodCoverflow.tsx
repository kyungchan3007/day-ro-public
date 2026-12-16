"use client";

import type { CSSProperties } from "react";

import { cn } from "@dayro/ui";
import { homeStatic } from "@/shared/static/home";
import { Icon3d } from "@/shared/ui/icon3d";

import { COVERFLOW_LEAD, useNeighborhoodCoverflow } from "../hooks/useNeighborhoodCoverflow";
import { HOME_NEIGHBORHOOD_COUNT, type HomeNeighborhood } from "../model/home-neighborhood";
import { HomeHeading } from "./HomeHeading";
import { HomeNeighborhoodLink } from "./HomeNeighborhoodLink";

import styles from "./css/HomeNeighborhoods.module.css";

/** 받는 중 빈 카드 5장(이름 없음). */
const PENDING_CARDS: readonly HomeNeighborhood[] = Array.from({ length: HOME_NEIGHBORHOOD_COUNT }, (_, index) => ({
  name: `pending-${index}`,
  dong: "",
  gu: "",
  photo: null,
}));

/** 폭 480px 이상은 데스크톱 5:2 사진(D-70). */
const DESKTOP_MEDIA = "(min-width: 480px)";
/** 카드 폭 = 칸 폭(최대 640) - 32. */
const DESKTOP_SIZES = "(min-width: 640px) 608px, calc(100vw - 32px)";
const MOBILE_SIZES = "calc(100vw - 32px)";

export interface HomeNeighborhoodCoverflowProps {
  /** 그릴 동네. null 이면 받는 중 — 같은 자리에 빈 카드 5장(빛)만 그려 아래 칸이 밀리지 않게 한다. */
  neighborhoods: readonly HomeNeighborhood[] | null;
  /** 첫 카드 사진을 먼저 받을지(회원 홈 LCP). 숨긴 채 내려오는 비회원 홈은 false. */
  imagePriority?: boolean;
}

/**
 * 인기 동네 세로 커버플로우 (D-35~D-39 · D-70~D-72).
 * 제목 · 사진 칸이 sticky 무대에 고정되고, 스크롤 230px 마다 한 동네씩 넘어간다(CSS 스크롤 연동).
 * 1위 가운데에서 시작 · 아래로 2~5위 → 목적 카드 · 위로 5 → 4 → 3 → 2 → 1위 한 바퀴 후 처음 상태(2026-12-12 사용자 확정).
 * 5장이 아니거나 스크롤 연동을 지원하지 않으면 세로 목록으로 그린다.
 */
export function HomeNeighborhoodCoverflow({ neighborhoods, imagePriority = false }: HomeNeighborhoodCoverflowProps) {
  const cards = neighborhoods ?? PENDING_CARDS;
  const flow = cards.length === HOME_NEIGHBORHOOD_COUNT;
  const { sectionRef, stageRef, shiftRef, imageProps, isLoaded, allLoaded, notice, loop } = useNeighborhoodCoverflow({
    count: cards.length,
    photoCount: cards.filter((card) => card.photo).length,
    flow,
    pending: neighborhoods === null,
  });
  const { label, loading } = homeStatic.neighborhoods;

  return (
    <section ref={sectionRef} aria-label={label} className={cn(styles.cf, flow && styles.flow, loop && styles.loop)}>
      {/* 맞춤 자리: 위쪽 한 바퀴 5칸(.loop 일 때만) + 1위 ~ 5위 5칸 */}
      {Array.from({ length: COVERFLOW_LEAD + cards.length }, (_, index) => (
        <span key={index} aria-hidden="true" data-cf-snap="" className={styles.snap} style={{ "--snap-index": index } as CSSProperties} />
      ))}
      <div ref={stageRef} className={styles.stage}>
        <HomeHeading />
        <div className={styles.wrap}>
          <div className={styles.track} aria-busy={!allLoaded}>
            <div ref={shiftRef} className={styles.shift}>
              {cards.map((neighborhood, index) => (
                <div
                  key={neighborhood.name}
                  role={neighborhoods ? "group" : undefined}
                  aria-label={neighborhoods ? `${index + 1}번째 동네 ${neighborhood.name}` : undefined}
                  aria-hidden={neighborhoods ? undefined : true}
                  data-loaded={neighborhoods ? (neighborhood.photo ? isLoaded(index) : true) : false}
                  className={styles.card}
                  style={{ "--sheen-delay": `${index * 0.12}s` } as CSSProperties}
                >
                  {neighborhoods ? null : <div aria-hidden="true" className={styles.sheen} />}
                  {neighborhood.photo ? (
                    <>
                      <picture>
                        <source media={DESKTOP_MEDIA} srcSet={neighborhood.photo.placeholderDesktop} />
                        <img src={neighborhood.photo.placeholderMobile} alt="" className={cn(styles.photo, styles.placeholder)} />
                      </picture>
                      <picture>
                        <source media={DESKTOP_MEDIA} srcSet={neighborhood.photo.desktopSrcSet} sizes={DESKTOP_SIZES} />
                        <img
                          {...imageProps(index)}
                          src={neighborhood.photo.src}
                          srcSet={neighborhood.photo.mobileSrcSet}
                          sizes={MOBILE_SIZES}
                          alt=""
                          decoding="async"
                          loading={imagePriority && index === 0 ? "eager" : "lazy"}
                          fetchPriority={imagePriority && index === 0 ? "high" : "auto"}
                          className={cn(styles.photo, styles.full)}
                        />
                      </picture>
                      <div aria-hidden="true" className={styles.sheen} />
                    </>
                  ) : null}
                  {neighborhoods ? (
                    <div className={styles.info}>
                      <div>
                        <b className={styles.name}>{neighborhood.name}</b>
                        <span className={styles.place}>
                          {neighborhood.gu ? `${neighborhood.dong} · ${neighborhood.gu}` : neighborhood.dong}
                        </span>
                      </div>
                      <span className={styles.goSlot}>
                        <HomeNeighborhoodLink region={neighborhood.name} />
                      </span>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className={styles.dots}>
            {cards.map((neighborhood) => (
              <i key={neighborhood.name} className={styles.dot} />
            ))}
            <i className={styles.pill} />
          </div>
          <div aria-hidden="true" data-visible={notice.visible} data-long={notice.long} className={styles.notice}>
            <Icon3d name="map-pin" size={26} className={styles.noticeIcon} />
            {loading}
          </div>
          {/* 읽기 프로그램에는 안내가 뜰 때만 문구를 넣어 알린다 */}
          <p role="status" className="sr-only">
            {notice.visible ? loading : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
