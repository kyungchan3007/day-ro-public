import type { StorybookConfig } from '@storybook/nextjs-vite';

// 범용 UI 패키지 스토리(issue #381). Chromatic 은 web 스토리북 하나로 유지한다.
const packageUiStories = "../../../packages/ui/src/**/*.stories.@(ts|tsx)";
// Chromatic 은 공통 컴포넌트(packages/ui · src/shared/ui) 스토리만 찍는다(issue #496 D-17). CI chromatic job 이 STORYBOOK_SCOPE=shared 로 빌드한다.
// Vitest 브라우저 검사 · 로컬 스토리북은 전체 스토리(D-16).
const stories =
  process.env.STORYBOOK_SCOPE === "shared"
    ? ["../src/shared/ui/**/*.stories.@(js|jsx|mjs|ts|tsx)", packageUiStories]
    : ["../src/**/*.stories.@(js|jsx|mjs|ts|tsx)", packageUiStories];

const config: StorybookConfig = {
  "stories": stories,
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ]
};
export default config;
