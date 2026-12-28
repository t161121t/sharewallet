import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Wordmark from "./Wordmark";

const meta = {
  title: "UI/Wordmark",
  component: Wordmark,
  tags: ["autodocs"],
} satisfies Meta<typeof Wordmark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
