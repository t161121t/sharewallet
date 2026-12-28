"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ColorPalette, { PALETTE } from "@/components/ui/ColorPalette";
import FormField from "@/components/ui/FormField";
import GroupAvatar from "@/components/ui/GroupAvatar";
import ImagePicker from "@/components/ui/ImagePicker";
import TextField from "@/components/ui/TextField";
import { ApiClientError, createGroup, setSelectedGroupId } from "@/lib/apiClient";

export default function NewGroupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PALETTE[0].color);
  const [iconUrl, setIconUrl] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("グループ名を入力してください");
      return;
    }
    setLoading(true);
    try {
      const group = await createGroup({ name: name.trim(), color, iconUrl });
      setSelectedGroupId(group.id);
      toast.success("グループを作成しました");
      router.push("/dashboard");
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("グループ作成に失敗しました");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="グループを作成"
        back={{ href: "/dashboard", label: "ホーム" }}
      />
      <form
        noValidate
        className="max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          void handleCreate();
        }}
      >
        <Card
          footer={
            <>
              <Button href="/dashboard" variant="outline">
                キャンセル
              </Button>
              <Button type="submit" loading={loading}>
                作成する
              </Button>
            </>
          }
        >
          <div className="space-y-5">
            <TextField label="グループ名" required placeholder="例: ふたりの家計、テニスサークル" value={name} onChange={setName} />
            <FormField label="グループアイコン" optional>
              <ImagePicker
                preview={<GroupAvatar name={name || "グループ"} color={color} iconUrl={iconUrl} size={56} />}
                hasImage={Boolean(iconUrl)}
                onChange={setIconUrl}
              />
            </FormField>
            <FormField label="テーマカラー">
              <ColorPalette value={color} onChange={setColor} aria-label="テーマカラー" />
            </FormField>
          </div>
        </Card>
      </form>
    </AppShell>
  );
}
