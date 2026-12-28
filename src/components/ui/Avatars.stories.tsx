import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GroupAvatar from "./GroupAvatar";
import MemberAvatar from "./MemberAvatar";

const meta = {
  title: "UI/Avatar",
  component: MemberAvatar,
  tags: ["autodocs"],
  args: { name: "田中 太郎", color: "#1f3a68", size: 40 },
} satisfies Meta<typeof MemberAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-3">
      {[20, 24, 32, 40, 64].map((size) => (
        <MemberAvatar key={size} name="鈴木" color="#db2777" size={size} />
      ))}
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <div className="flex items-end gap-3">
      <GroupAvatar name="渋谷シェアハウス" color="#1f3a68" size={40} />
      <GroupAvatar name="沖縄旅行" color="#0d9488" size={56} />
    </div>
  ),
};
