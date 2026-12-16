import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, within } from "storybook/test";

import { DoneDialog } from "../../feedback/DoneDialog";

/** 요청 완료 알림(문의 접수 · 회원탈퇴 완료 등) 공통 확인 창. */
const meta = {
  component: DoneDialog,
  tags: ["ai-generated"],
  args: {
    open: true,
    onClose: fn(),
    title: "문의가 접수됐어요",
    body: "남겨주신 이메일로\n답변을 보내드릴게요.",
    confirmLabel: "확인",
  },
} satisfies Meta<typeof DoneDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement, userEvent }) => {
    // 대화창은 body 에 portal 로 그려진다(ConfirmDialog 스토리와 같은 방식).
    const portalCanvas = within(canvasElement.ownerDocument.body);
    await userEvent.click(await portalCanvas.findByRole("button", { name: "확인" }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};
