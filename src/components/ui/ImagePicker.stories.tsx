import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GroupAvatar from "./GroupAvatar";
import ImagePicker from "./ImagePicker";

const meta = {
  title: "UI/Form/ImagePicker",
  component: ImagePicker,
  tags: ["autodocs"],
  args: { preview: null, hasImage: false, onChange: () => {} },
  render: function Render() {
    const [url, setUrl] = useState<string | undefined>();
    return (
      <ImagePicker
        preview={<GroupAvatar name="渋谷シェアハウス" color="#1f3a68" iconUrl={url} size={56} />}
        hasImage={Boolean(url)}
        onChange={setUrl}
      />
    );
  },
} satisfies Meta<typeof ImagePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
