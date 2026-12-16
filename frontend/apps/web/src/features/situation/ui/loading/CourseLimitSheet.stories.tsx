import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { CourseLimitSheet } from "./CourseLimitSheet";

/** 오늘 코스 만들기 끝 시트 (시안 29-02, 2026-12-13). 고르면 시트가 내려간(240ms) 뒤 한 번만 이동한다. */
const meta = {
  component: CourseLimitSheet,
  tags: ["ai-generated"],
  args: { open: true, remainingRetries: 3, onContinue: fn(), onStop: fn() },
} satisfies Meta<typeof CourseLimitSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneRetryLeft: Story = { args: { remainingRetries: 1 } };

export const ContinueMovesOnceAfterClose: Story = {
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    // 열리는 움직임(G 360ms)이 끝나면 보인다
    await waitFor(() => expect(body.getByRole("dialog", { name: "오늘 코스 만들기는 끝났어요" })).toBeVisible());
    await expect(body.getByText(/선택하신 코스에서 AI가/)).toHaveTextContent("선택하신 코스에서 AI가 3회 더 찾아줄 수 있어요");

    const button = body.getByRole("button", { name: "다른 코스도 볼래" });
    await userEvent.click(button);
    await userEvent.click(button);
    await waitFor(() => expect(args.onContinue).toHaveBeenCalledTimes(1));
    await expect(args.onStop).not.toHaveBeenCalled();
  },
};

export const StopGoesHome: Story = {
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(body.getByRole("button", { name: "그만 볼래" }));
    await waitFor(() => expect(args.onStop).toHaveBeenCalledTimes(1));
    await expect(args.onContinue).not.toHaveBeenCalled();
  },
};
