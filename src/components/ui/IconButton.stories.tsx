import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChevronLeft, Pencil, Trash2 } from "lucide-react";
import IconButton from "./IconButton";

const meta = {
  title: "UI/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  args: { "aria-label": "編集", icon: <Pencil size={16} /> },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Danger: Story = { args: { "aria-label": "削除", tone: "danger", icon: <Trash2 size={16} /> } };

export const Small: Story = { args: { "aria-label": "前の月", size: "sm", icon: <ChevronLeft size={16} /> } };
