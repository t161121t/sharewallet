import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "./Button";
import GenreSelect from "./GenreSelect";
import Modal from "./Modal";
import TextField from "./TextField";

const meta = {
  title: "UI/Modal",
  component: Modal,
  tags: ["autodocs"],
  args: { open: true, onClose: () => {}, title: "支出を編集", children: null },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    const [genre, setGenre] = useState("食費");
    const [amount, setAmount] = useState("1200");
    return (
      <>
        <Button onClick={() => setOpen(true)}>モーダルを開く</Button>
        <Modal
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          footer={
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
              <Button onClick={() => setOpen(false)}>変更を保存</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <GenreSelect value={genre} onChange={setGenre} required />
            <TextField label="金額" required suffix="円" value={amount} onChange={setAmount} />
          </div>
        </Modal>
      </>
    );
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = { globals: { viewport: { value: "mobile1" } } };
