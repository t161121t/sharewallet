import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Link from "next/link";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import AuthLayout from "./AuthLayout";

const meta = {
  title: "Layout/AuthLayout",
  component: AuthLayout,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    title: "ログイン",
    description: "メールアドレスでログインしてください",
    note: (
      <>
        はじめての方は <Link href="#" className="font-bold text-primary-700">新規登録</Link>
      </>
    ),
    children: (
      <div className="flex flex-col gap-4">
        <TextField label="メールアドレス" type="email" value="" onChange={() => {}} placeholder="example@example.com" />
        <TextField label="パスワード" type="password" value="" onChange={() => {}} placeholder="パスワードを入力" />
        <Button size="lg" fullWidth className="mt-2">ログイン</Button>
      </div>
    ),
  },
} satisfies Meta<typeof AuthLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Login: Story = {};

export const Top: Story = {
  args: {
    title: "みんなの支出を、まとめて割り勘。",
    description: "シェアハウスや旅行の立て替えを記録・精算",
    note: undefined,
    children: (
      <div className="flex flex-col gap-3">
        <Button size="lg" fullWidth>はじめる</Button>
        <Button size="lg" variant="outline" fullWidth>ログイン</Button>
      </div>
    ),
  },
};

export const Mobile: Story = { globals: { viewport: { value: "mobile2" } } };
