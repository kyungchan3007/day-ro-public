import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { MapPin } from "../../ui/pin/MapPin";

const meta = {
  component: MapPin,
  tags: ["ai-generated"],
  args: { order: 1 },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", width: 200, height: 120, background: "#fbe9a6" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MapPin>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 첫 장소 핀(흰 바탕 · 보라 번호). 동그라미 가운데가 left · top 기준점. */
export const Default: Story = {
  args: { style: { left: "50%", top: "70%" } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).toContain("1");
  },
};

/** 두 번째부터는 보라 바탕 · 흰 번호. 만드는 중처럼 떨어져 꽂힘(240ms 튕김) → 번호 도장. */
export const Drop: Story = {
  args: { order: 2, drop: true, dropDelayMs: 300, style: { left: "50%", top: "70%" } },
};
