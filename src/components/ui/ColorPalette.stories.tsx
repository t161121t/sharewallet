import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ColorPalette, { PALETTE } from "./ColorPalette";

const meta = {
  title: "UI/Form/ColorPalette",
  component: ColorPalette,
  tags: ["autodocs"],
  args: { value: PALETTE[0].color, onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <ColorPalette {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof ColorPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
