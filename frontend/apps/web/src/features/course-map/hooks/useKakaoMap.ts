"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { CoursePoint } from "@/entities/course";
import {
  loadKakaoMapSdkWithRetry,
  type KakaoCustomOverlay,
  type KakaoMap,
  type KakaoMapsNamespace,
  type KakaoPolyline,
} from "../lib/kakao-map-loader";
import { createMapPinElement, setPinNumber, type MapPinElement } from "../lib/map-pin-dom";
import { getKakaoMapAppKey, isDrawableMapPoint } from "../model/kakao-map-resources";
import {
  lineDrawDelay,
  lineTip,
  PIN_LINE_DRAW_MS,
  pinDropDelay,
  pinKey,
  pinSceneMode,
} from "../model/map-pin-sequence";

export type KakaoMapStatus = "loading" | "ready" | "error" | "empty";

export interface UseKakaoMapResult {
  /** 지도가 그려질 컨테이너에 연결할 ref. */
  containerRef: React.RefObject<HTMLDivElement | null>;
  status: KakaoMapStatus;
}

/**
 * primary 토큰(--color-primary) 의 실제 값. 경로선(Polyline)은 SDK 가 SVG 속성으로 그려
 * CSS 변수를 못 읽으므로 리터럴로 둔다. 핀은 DOM 오버레이라 토큰 클래스를 그대로 쓴다.
 */
const PRIMARY_STROKE = "#6a4bd6"; // 2026-12-11 개편 (이전 #7800e9)
/** 서울시청: 좌표가 하나도 없을 때의 기본 중심. */
const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };
/** 초기 확대 수준. 지점이 있으면 곧바로 bounds 에 맞춰진다(issue #229 상수화). */
const DEFAULT_MAP_LEVEL = 5;
/** 경로선 두께 · 불투명도 · 선 모양(시안 28 확정 코스 선 4px). */
const ROUTE_STROKE_WEIGHT = 4;
const ROUTE_STROKE_OPACITY = 0.9;
const ROUTE_STROKE_STYLE = "solid";

interface MapContext {
  maps: KakaoMapsNamespace;
  map: KakaoMap;
}

interface PinEntry {
  overlay: KakaoCustomOverlay;
  pin: MapPinElement;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Kakao 지도 렌더 훅 (features/course-map).
 *
 * 지도는 한 번만 만들고, 지점(`points`)이 바뀔 때 핀 · 선만 다시 그린다(시안 28).
 * - 처음 · 장소가 바뀜: 핀이 22px 위에서 차례로 떨어져 꽂히고(0 · 600 · 1100ms) 번호가 찍힌 뒤, 구간 선이 차례로 그려진다(300 · 800ms, 420ms 감속)
 * - 순서만 바뀜: 핀은 자리에 두고 번호만 굴러 바뀌고, 선은 새 순서로 다시 그려진다
 * - 동작 줄이기: 끝 상태만
 * 좌표가 없는(null) 지점은 제외하고, 남은 지점이 모두 화면에 들어오도록 bounds 를 맞춘다.
 */
export function useKakaoMap(points: CoursePoint[]): UseKakaoMapResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pinsRef = useRef(new Map<string, PinEntry>());
  const [context, setContext] = useState<MapContext | null>(null);

  // 좌표가 유효한 지점만 남긴다(선택 순서 order 는 그대로 유지).
  const validPoints = useMemo(() => points.filter(isDrawableMapPoint), [points]);
  const hasPoints = validPoints.length > 0;

  // "empty"(좌표 없음)/초기 "loading" 은 렌더 시점에 파생한다(effect 내 동기 setState 회피).
  // ready/error 는 SDK 로드 콜백(비동기)에서만 갱신한다.
  const [status, setStatus] = useState<KakaoMapStatus>(() => (hasPoints ? "loading" : "empty"));

  // 지도 만들기: 한 번(좌표가 생길 때).
  useEffect(() => {
    if (!hasPoints) {
      return;
    }
    let cancelled = false;
    const pins = pinsRef.current;

    loadKakaoMapSdkWithRetry(getKakaoMapAppKey())
      .then((maps: KakaoMapsNamespace) => {
        if (cancelled || !containerRef.current) {
          return;
        }
        const map: KakaoMap = new maps.Map(containerRef.current, {
          center: new maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: DEFAULT_MAP_LEVEL,
        });
        setContext({ maps, map });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
      pins.forEach((entry) => entry.overlay.setMap(null));
      pins.clear();
      setContext(null);
    };
  }, [hasPoints]);

  // 핀 · 선 그리기: 지점이 바뀔 때마다.
  useEffect(() => {
    if (!context || validPoints.length === 0) {
      return;
    }
    const { maps, map } = context;
    const pins = pinsRef.current;
    const reduced = prefersReducedMotion();
    const keys = validPoints.map(pinKey);
    const mode = pinSceneMode([...pins.keys()], keys);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const frames: number[] = [];
    const lines: KakaoPolyline[] = [];
    const latLngOf = (p: { latitude: number; longitude: number }) => new maps.LatLng(p.latitude, p.longitude);

    if (mode === "reorder") {
      // 핀은 자리에 두고 번호만 굴린다.
      validPoints.forEach((point, index) => {
        const entry = pins.get(keys[index]);
        if (!entry || entry.pin.order === point.order) return;
        setPinNumber(entry.pin, point.order, reduced ? null : point.order > entry.pin.order ? "up" : "down");
      });
    } else {
      pins.forEach((entry) => entry.overlay.setMap(null));
      pins.clear();
      validPoints.forEach((point, index) => {
        const pin = createMapPinElement(point.order, { drop: !reduced, delayMs: pinDropDelay(index) });
        const overlay = new maps.CustomOverlay({
          position: latLngOf(point),
          content: pin.root,
          yAnchor: 0.5,
          xAnchor: 0.5,
          zIndex: 2,
        });
        overlay.setMap(map);
        pins.set(keys[index], { overlay, pin });
      });
      // 모든 지점이 보이도록 화면을 맞춘다.
      const bounds = new maps.LatLngBounds();
      validPoints.forEach((point) => bounds.extend(latLngOf(point)));
      if (!bounds.isEmpty()) {
        map.setBounds(bounds);
      }
    }

    // 구간 선: 앞 핀에서 다음 핀까지 차례로 그린다(420ms 감속). 동작 줄이기면 바로 끝 모양.
    validPoints.slice(1).forEach((to, index) => {
      const from = validPoints[index];
      const line = new maps.Polyline({
        path: reduced ? [latLngOf(from), latLngOf(to)] : [latLngOf(from), latLngOf(from)],
        strokeWeight: ROUTE_STROKE_WEIGHT,
        strokeColor: PRIMARY_STROKE,
        strokeOpacity: ROUTE_STROKE_OPACITY,
        strokeStyle: ROUTE_STROKE_STYLE,
      });
      lines.push(line);
      if (reduced) {
        line.setMap(map);
        return;
      }
      timers.push(
        setTimeout(() => {
          line.setMap(map);
          const start = performance.now();
          const tick = (now: number) => {
            const t = (now - start) / PIN_LINE_DRAW_MS;
            line.setPath([latLngOf(from), latLngOf(lineTip(from, to, t))]);
            if (t < 1) frames.push(requestAnimationFrame(tick));
          };
          frames.push(requestAnimationFrame(tick));
        }, lineDrawDelay(index)),
      );
    });

    return () => {
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
      lines.forEach((line) => line.setMap(null));
    };
  }, [context, validPoints]);

  return { containerRef, status };
}
