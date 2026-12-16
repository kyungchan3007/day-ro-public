import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Icon3d, type Icon3dName } from "../../icon3d";

const NAMES: Icon3dName[] = [
  "clock",
  "map-pin",
  "heart",
  "fork-knife",
  "cup",
  "sun",
  "moon",
  "bag",
  "palette",
  "fire",
  "gift",
  "chat",
  "glass",
];

/** 작은 3D 아이콘(3dicons CC0 · 포크나이프만 Fluent MIT). 기본은 장식이라 읽기 프로그램이 건너뛴다. */
const meta = {
  component: Icon3d,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: { name: "clock", size: 40 },
} satisfies Meta<typeof Icon3d>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const All: Story = {
  render: (args) => (
    <ul className="grid grid-cols-5 gap-4">
      {NAMES.map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 text-caption text-text-muted">
          <Icon3d {...args} name={name} />
          {name}
        </li>
      ))}
    </ul>
  ),
};
