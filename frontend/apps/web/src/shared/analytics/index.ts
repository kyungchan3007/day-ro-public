/** 무거운 분석 runtime을 정적으로 참조하지 않는 public API. */
export { getAnalyticsConfig } from "./config";
export { trackEvent } from "./track";
export { scheduleAnalytics } from "./runtime/dispatch";
export type { AnalyticsContext } from "./runtime/dispatch";

export { ATTRIBUTION_QUERY_KEYS } from "./attribution/query-keys";
