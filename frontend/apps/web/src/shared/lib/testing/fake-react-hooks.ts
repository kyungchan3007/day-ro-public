/**
 * 단위 테스트용 가짜 React 훅 (node 환경, 렌더러 없음).
 * 상태 · ref · callback · effect 의존성을 칸 배열에 두고, 렌더할 때마다 순서대로 다시 읽는다.
 * 의존성이 같으면 같은 callback 을 돌려주고, 의존성이 바뀐 렌더에서만 effect 를 실행한다(실제 React 와 같게).
 *
 * 쓰는 법:
 *   vi.mock("react", async (original) => (await import("@/shared/lib/testing/fake-react-hooks")).withFakeHooks(original));
 *   beforeEach(resetHookSlots); renderProbe(Probe) 로 한 번 렌더.
 */
const slots = { values: [] as unknown[], next: 0 };

function sameDeps(a: readonly unknown[] | undefined, b: readonly unknown[] | undefined): boolean {
  return Boolean(a && b && a.length === b.length && a.every((dep, i) => Object.is(dep, b[i])));
}

export const fakeReactHooks = {
  useState: <T>(initial: T) => {
    const at = slots.next++;
    if (slots.values.length <= at) slots.values.push(initial);
    return [slots.values[at] as T, (value: T) => void (slots.values[at] = value)] as const;
  },
  useRef: <T>(initial: T) => {
    const at = slots.next++;
    if (slots.values.length <= at) slots.values.push({ current: initial });
    return slots.values[at] as { current: T };
  },
  useCallback: <T>(fn: T, deps: readonly unknown[]) => {
    const at = slots.next++;
    const prev = slots.values[at] as { fn: T; deps: readonly unknown[] } | undefined;
    if (prev && sameDeps(prev.deps, deps)) return prev.fn;
    slots.values[at] = { fn, deps };
    return fn;
  },
  useEffect: (effect: () => void, deps?: readonly unknown[]) => {
    const at = slots.next++;
    const prev = slots.values[at] as readonly unknown[] | undefined;
    slots.values[at] = deps;
    if (!deps || !sameDeps(prev, deps)) effect();
  },
};

/** vi.mock("react") 팩토리 — 진짜 React 위에 가짜 훅만 덮는다. */
export async function withFakeHooks(original: () => Promise<unknown>) {
  return { ...(await original()) as object, ...fakeReactHooks };
}

/** 테스트마다 칸을 비운다(새로 마운트한 것과 같음). */
export function resetHookSlots(): void {
  slots.values = [];
  slots.next = 0;
}

/** 같은 컴포넌트를 한 번 더 렌더한다(칸은 유지). */
export function renderProbe<T>(probe: () => T): T {
  slots.next = 0;
  return probe();
}
