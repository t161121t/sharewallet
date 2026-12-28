import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Select from "./Select";

const meta = {
  title: "UI/Form/Select",
  component: Select,
  tags: ["autodocs"],
  args: {
    "aria-label": "グループ",
    placeholder: "選択してください",
    options: [
      { value: "a", label: "渋谷シェアハウス" },
      { value: "b", label: "沖縄旅行 2026" },
      { value: "c", label: "研究室" },
    ],
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Invalid: Story = { args: { invalid: true } };
