import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GenreSelect from "./GenreSelect";

const meta = {
  title: "UI/Form/GenreSelect",
  component: GenreSelect,
  tags: ["autodocs"],
  args: { value: "", onChange: () => {}, required: true },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-sm">
        <GenreSelect {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof GenreSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = { args: { value: "食費" } };
