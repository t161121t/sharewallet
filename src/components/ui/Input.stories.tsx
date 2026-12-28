import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Input from "./Input";

const meta = {
  title: "UI/Form/Input",
  component: Input,
  tags: ["autodocs"],
  args: { placeholder: "店名・内容など", "aria-label": "メモ" },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSuffix: Story = {
  args: { suffix: "円", defaultValue: "1,200", inputMode: "numeric", className: "text-right tabular-nums", "aria-label": "金額" },
};

export const Invalid: Story = { args: { invalid: true, defaultValue: "abc" } };

export const Disabled: Story = { args: { disabled: true, defaultValue: "編集できません" } };
