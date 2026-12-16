import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { CourseGenerateCta } from "./CourseGenerateCta";

/** 코스 만드는 중 하단 버튼 — 로딩 "코스 만드는 중"(스피너) · 완성 "코스 보러 가기"(보라) (시안 11, 승인 2026-12-16). */
const meta = {
  component: CourseGenerateCta,
  args: { ready: false, onViewCourse: fn() },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CourseGenerateCta>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 만드는 중: "코스 만드는 중" + 스피너, 눌리지 않음(disabled). */
export const Making: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "코스 만드는 중" });
    await expect(button).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: "코스 보러 가기" })).toBeNull();
  },
};

/** 완성: "코스 보러 가기"(보라) 켜지고 누르면 이동이 불린다. */
export const Ready: Story = {
  args: { ready: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "코스 보러 가기" });
    await expect(button).toBeEnabled();
    await userEvent.click(button);
    await expect(args.onViewCourse).toHaveBeenCalledTimes(1);
  },
};
