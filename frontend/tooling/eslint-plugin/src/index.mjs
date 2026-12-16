import noLogicInTsx from "./no-logic-in-tsx.mjs";

/** tsx 검사에서 빼는 파일(테스트 · 스토리 · 미리보기 · 가짜 데이터). */
const TSX_IGNORES = [
  "**/*.test.tsx",
  "**/*.stories.tsx",
  "**/stories/**",
  "**/test/**",
  "**/e2e/**",
  "**/mocks/**",
  "**/app/ui-preview/**",
];

const plugin = {
  meta: { name: "@dayro/eslint-plugin" },
  rules: { "no-logic-in-tsx": noLogicInTsx },
};

/** 각 앱 · 패키지 eslint 설정에 펼쳐 넣는 설정 묶음. */
plugin.configs = {
  tsx: [
    {
      files: ["**/*.tsx"],
      ignores: TSX_IGNORES,
      plugins: { dayro: plugin },
      rules: { "dayro/no-logic-in-tsx": "error" },
    },
  ],
};

export default plugin;
