import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { CourseOrderStrip } from "../../ui/course/CourseOrderStrip";

const meta = {
  component: CourseOrderStrip,
  tags: ["ai-generated"],
  args: {
    max: 5,
    hint: "다시 탭하면 선택이 해제돼요",
    items: [
      { id: "a", name: "카페 레이어드", icon: "cup" },
      { id: "b", name: "연남 파스타", icon: "fork-knife" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ width: 343 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CourseOrderStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 일부만 채워진 상태(빈 칸은 점선 원 + 번호 + "비어 있음"). */
export const Partial: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "선택한 방문 순서" })).toBeVisible();
  },
};

export const Empty: Story = {
  args: { items: [], hint: "최소 1곳을 선택해야해요" },
};

export const Full: Story = {
  args: {
    items: [
      { id: "a", name: "카페 레이어드", icon: "cup" },
      { id: "b", name: "연남 파스타", icon: "fork-knife" },
      { id: "c", name: "경의선숲길", icon: "sun" },
      { id: "d", name: "연남 소품샵", icon: "bag" },
      { id: "e", name: "연남 루프탑 바", icon: "moon" },
    ],
  },
};
