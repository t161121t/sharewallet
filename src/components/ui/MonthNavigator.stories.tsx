import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MonthNavigator from "./MonthNavigator";

const meta = {
  title: "UI/MonthNavigator",
  component: MonthNavigator,
  tags: ["autodocs"],
  args: { value: { year: 2026, month: 12 }, onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <MonthNavigator value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof MonthNavigator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
