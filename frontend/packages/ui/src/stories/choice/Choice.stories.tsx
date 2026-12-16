import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Choice } from "../../choice/Choice";

const meta = {
  component: Choice,
  tags: ["ai-generated"],
  parameters: { layout: "padded" },
  args: { children: "보기", className: "min-h-11 gap-3 text-control text-text-strong" },
} satisfies Meta<typeof Choice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Checkbox: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Radio: Story = { args: { type: "radio", name: "story-radio", defaultChecked: true } };

export const Invalid: Story = { args: { "aria-invalid": true } };
