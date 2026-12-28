import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import SegmentedControl from "./SegmentedControl";

const meta = {
  title: "UI/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  args: {
    "aria-label": "負担の分け方",
    options: [
      { value: "equal", label: "均等" },
      { value: "custom", label: "割合を指定" },
    ],
    value: "equal",
    onChange: () => {},
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** クリック・左右の矢印キーで切り替えられる */
export const Interactive: Story = {
  render: (args) => {
    const [value, setValue] = useState("equal");
    return <SegmentedControl {...args} value={value} onChange={setValue} />;
  },
};

export const Disabled: Story = { args: { disabled: true } };
