import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import GenrePicker from "./GenrePicker";

const meta = {
  title: "UI/GenrePicker",
  component: GenrePicker,
  tags: ["autodocs"],
  args: { value: "", onChange: () => {}, required: true },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof GenrePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** クリック・矢印キーで選べる */
export const Interactive: Story = {
  render: (args) => {
    const [value, setValue] = useState("食費");
    return <GenrePicker {...args} value={value} onChange={setValue} />;
  },
};

export const WithError: Story = { args: { error: "ジャンルを選んでください" } };
