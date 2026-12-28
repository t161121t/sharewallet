import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FormField from "./FormField";
import Input from "./Input";

const meta = {
  title: "UI/Form/FormField",
  component: FormField,
  tags: ["autodocs"],
  args: { label: "メールアドレス", htmlFor: "email", children: null },
  render: (args) => (
    <div className="max-w-sm">
      <FormField {...args}>
        <Input id="email" placeholder="example@example.com" invalid={Boolean(args.error)} />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Required: Story = { args: { required: true } };

export const Optional: Story = { args: { label: "メモ", optional: true } };

export const WithHint: Story = { args: { required: true, hint: "ログインに使います" } };

export const WithError: Story = { args: { required: true, error: "メールアドレスを入力してください" } };
