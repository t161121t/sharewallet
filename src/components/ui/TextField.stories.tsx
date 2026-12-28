import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TextField from "./TextField";

const meta = {
  title: "UI/Form/TextField",
  component: TextField,
  tags: ["autodocs"],
  args: { label: "名前", value: "", onChange: () => {}, placeholder: "山田 太郎" },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-sm">
        <TextField {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Required: Story = { args: { required: true, hint: "グループのメンバーに表示されます" } };

export const WithError: Story = { args: { required: true, error: "名前を入力してください" } };

export const Password: Story = { args: { label: "パスワード", type: "password", required: true, hint: "8文字以上で入力してください" } };
