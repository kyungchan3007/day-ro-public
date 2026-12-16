import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { GuestSavedButton } from "./GuestSavedButton";

/** 비회원 홈 "찜한 코스" — 이동 대신 로그인 안내 시트(issue #530 D-06, 시안 27-02). */
const meta = {
  component: GuestSavedButton,
  args: {
    children: "찜한 코스",
    loginAction: (
      <button type="button" className="h-13 w-full rounded-card bg-[#FEE500]">
        카카오 로그인
      </button>
    ),
  },
} satisfies Meta<typeof GuestSavedButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 누르면 시트: 제목 · 카카오 로그인 · 계속 둘러보기. 계속 둘러보기는 시트만 닫는다. */
export const OpensLoginSheet: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "찜한 코스" }));

    const dialog = await body.findByRole("dialog", { name: "로그인이 필요한 서비스입니다" });
    // 올라오는 동안은 보이지 않을 수 있어 기다린다.
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "카카오 로그인" })).toBeVisible());
    await userEvent.click(within(dialog).getByRole("button", { name: "계속 둘러보기" }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
};
