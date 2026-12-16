import { defineConfig } from "vitest/config";
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
// 워크스페이스에서는 server-only 가 루트 node_modules 로 호이스팅될 수 있어 위치를 패키지 해석으로 찾는다(issue #374).
const serverOnlyEmpty = path.join(path.dirname(createRequire(import.meta.url).resolve('server-only')), 'empty.js');

// More info at: https://example.invalid
export default defineConfig({
  resolve: {
    alias: {
      "@": path.join(dirname, "src"),
      // 단위 테스트(node)는 react-server 조건으로 해석되지 않아 서버 전용 가드가 throw 한다.
      // Next 빌드에서는 그대로 클라이언트 import 를 막고, 테스트에서만 빈 모듈로 바꾼다(issue #139 S9).
      "server-only": serverOnlyEmpty,
    },
  },
  test: {
    projects: [{
      extends: true,
      test: {
        // CI 는 단위(unit)와 스토리북(storybook)을 따로 돌린다(issue #496 D-16). 로컬 test:unit 은 둘 다.
        name: "unit",
        environment: "node",
        include: ["src/**/*.{test,spec}.{ts,tsx}"],
        exclude: ["src/e2e/**/*"]
      }
    }, {
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://example.invalid
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});
