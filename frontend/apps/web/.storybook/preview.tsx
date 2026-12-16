import type { Preview } from "@storybook/nextjs-vite";
import { initialize, mswLoader } from "msw-storybook-addon";

// 앱 루트 레이아웃과 같은 글꼴(Pretendard) — @dayro/ui/font.css
import "@dayro/ui/font.css";
import "../src/app/globals.css";
import { storybookMswHandlers } from "../src/mocks/storybook-handlers";

initialize({ onUnhandledRequest: "bypass" });

const preview: Preview = {
  loaders: [mswLoader],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "error",
    },
    msw: {
      handlers: storybookMswHandlers,
    },
  },
};

export default preview;
