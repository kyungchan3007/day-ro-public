import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { SelectablePlaceCard } from "../../ui/card/SelectablePlaceCard";

const meta = {
  component: SelectablePlaceCard,
  tags: ["ai-generated"],
  args: {
    name: "카페 레이어드",
    category: "카페",
    icon: "cup",
    region: "연남동",
    rating: 4.6,
    onToggle: fn(),
  },
  decorators: [
    // 실제 사용처(시안 13 2열 · 사이 8px) 칸 폭.
    (Story) => (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: 343 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SelectablePlaceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 정보 버튼(ⓘ)이 함께 있는 카드(오른쪽 아래 44px). */
export const WithInfo: Story = {
  args: { onInfo: fn() },
};

/** 식사(D-11 fork-knife). */
export const Meal: Story = {
  args: { name: "연남 파스타", category: "식사", icon: "fork-knife" },
};

export const Selected: Story = {
  args: { selected: true, order: 2 },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /카페 레이어드/ });
    await expect(button).toHaveAttribute("aria-pressed", "true");
  },
};

/** 최대 선택 도달 시 미선택 카드의 비활성 상태. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /카페 레이어드/ })).toBeDisabled();
  },
};

export const LongName: Story = {
  args: { name: "아주 긴 장소 이름이 들어가는 경우의 줄임 확인용 카드" },
};

/** 평점이 없는 장소(rating null)는 별점을 노출하지 않는다. */
export const NoRating: Story = {
  args: { rating: null },
};
