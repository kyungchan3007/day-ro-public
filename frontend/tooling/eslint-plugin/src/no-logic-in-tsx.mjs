// tsx 는 화면만 그린다(SDD 2026-12-06-husky-coding-rules §1).
// 상태 · 효과는 커스텀 훅(hooks/useXxx.ts), 계산은 lib 순수 함수로 옮긴다.

export const BANNED_HOOKS = new Set([
  "useState",
  "useEffect",
  "useLayoutEffect",
  "useReducer",
  "useMemo",
  "useCallback",
  "useRef",
  "useSyncExternalStore",
  "useTransition",
  "useDeferredValue",
]);

const FETCH_OWNERS = new Set(["window", "globalThis", "self"]);

/** Next 가 이름으로 찾는 예약 export — 파일 최상위 함수여야 한다. */
const NEXT_RESERVED = new Set([
  "generateMetadata",
  "generateStaticParams",
  "generateViewport",
  "generateImageMetadata",
  "generateSitemaps",
]);

const isFunctionInit = (node) =>
  node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression";

/**
 * `renderXxx` 는 JSX 를 돌려주는 그리기 함수라 허용한다(예: 숨김이면 자식 자체가 null 이어야 하는 renderToast).
 */
const RENDER_HELPER = /^render[A-Z]/;

const isHelperName = (name) => /^[a-z]/.test(name) && !NEXT_RESERVED.has(name) && !RENDER_HELPER.test(name);

/** @type {import("eslint").Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: { description: "tsx 에서 React 기본 훅 · fetch · 계산 함수 선언을 막는다(화면만 그리기)." },
    schema: [],
    messages: {
      hook: "tsx 에서 {{name}} 을 직접 쓰지 않아요. 상태 · 효과는 커스텀 훅(hooks/useXxx.ts)으로 옮기고 값만 받아 그리세요.",
      fetch: "tsx 에서 fetch 를 부르지 않아요. 요청은 api/*.ts, 호출은 커스텀 훅에서 하세요.",
      helper: "tsx 최상위에 계산 함수 {{name}} 를 두지 않아요. lib/*.ts 의 순수 함수로 옮기세요(컴포넌트는 대문자로 시작).",
    },
  },
  create(context) {
    /** 별칭 → React 훅 이름 (`import { useState as s } from "react"`, `const { useState: s } = React`). */
    const hookAliases = new Map();
    /** React 모듈 전체를 받은 이름 (`import React`, `import * as R`). */
    const reactNamespaces = new Set(["React"]);

    function checkHelper(id) {
      if (id?.type === "Identifier" && isHelperName(id.name)) {
        context.report({ node: id, messageId: "helper", data: { name: id.name } });
      }
    }

    function checkTopLevel(statement) {
      const node =
        statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration"
          ? statement.declaration
          : statement;
      if (!node) return;
      if (node.type === "FunctionDeclaration") checkHelper(node.id);
      if (node.type === "VariableDeclaration") {
        for (const declarator of node.declarations) {
          if (isFunctionInit(declarator.init)) checkHelper(declarator.id);
        }
      }
    }

    const isReactModule = (init) =>
      (init?.type === "Identifier" && reactNamespaces.has(init.name)) ||
      (init?.type === "CallExpression" &&
        init.callee.type === "Identifier" &&
        init.callee.name === "require" &&
        init.arguments[0]?.type === "Literal" &&
        init.arguments[0].value === "react");

    /** 멤버 접근의 속성 이름(`R.useState` · `R["useState"]`). 알 수 없으면 null. */
    function propertyName(member) {
      if (!member.computed && member.property.type === "Identifier") return member.property.name;
      if (member.computed && member.property.type === "Literal" && typeof member.property.value === "string") {
        return member.property.value;
      }
      return null;
    }

    const reportHook = (node, name) => context.report({ node, messageId: "hook", data: { name } });

    return {
      Program(program) {
        program.body.forEach(checkTopLevel);
      },
      ImportDeclaration(node) {
        if (node.source.value !== "react") return;
        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportSpecifier") {
            const imported = specifier.imported.type === "Identifier" ? specifier.imported.name : specifier.imported.value;
            if (BANNED_HOOKS.has(imported)) hookAliases.set(specifier.local.name, imported);
          } else {
            reactNamespaces.add(specifier.local.name);
          }
        }
      },
      VariableDeclarator(node) {
        if (!isReactModule(node.init)) return;
        if (node.id.type === "Identifier") {
          reactNamespaces.add(node.id.name);
          return;
        }
        if (node.id.type !== "ObjectPattern") return;
        for (const property of node.id.properties) {
          if (property.type !== "Property" || property.computed || property.key.type !== "Identifier") continue;
          const local = property.value.type === "AssignmentPattern" ? property.value.left : property.value;
          if (BANNED_HOOKS.has(property.key.name) && local.type === "Identifier") {
            hookAliases.set(local.name, property.key.name);
          }
        }
      },
      CallExpression(node) {
        const { callee } = node;
        if (callee.type === "Identifier") {
          if (BANNED_HOOKS.has(callee.name)) reportHook(callee, callee.name);
          else if (hookAliases.has(callee.name)) reportHook(callee, hookAliases.get(callee.name));
          else if (callee.name === "fetch") context.report({ node: callee, messageId: "fetch" });
          return;
        }
        if (callee.type !== "MemberExpression" || callee.object.type !== "Identifier") return;
        const property = propertyName(callee);
        if (property === null) return;
        if (BANNED_HOOKS.has(property)) reportHook(callee, property);
        else if (property === "fetch" && FETCH_OWNERS.has(callee.object.name)) context.report({ node: callee, messageId: "fetch" });
      },
    };
  },
};
