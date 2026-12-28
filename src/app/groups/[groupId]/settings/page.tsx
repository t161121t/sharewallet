"use client";

import { normalizeEmail } from "@/lib/halfWidth";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Copy, Link2, UserMinus } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ColorPalette, { PALETTE } from "@/components/ui/ColorPalette";
import FormField from "@/components/ui/FormField";
import GroupAvatar from "@/components/ui/GroupAvatar";
import IconButton from "@/components/ui/IconButton";
import ImagePicker from "@/components/ui/ImagePicker";
import Input from "@/components/ui/Input";
import { List, ListItem } from "@/components/ui/List";
import MemberAvatar from "@/components/ui/MemberAvatar";
import TextField from "@/components/ui/TextField";
import type { Group, GroupInvitation, GroupRole } from "@/types";
import {
  ApiClientError,
  addMember,
  createInvitation,
  deleteGroup,
  getGroup,
  getInvitations,
  removeMember,
  revokeInvitation,
  updateGroup,
} from "@/lib/apiClient";

const ROLE_LABEL: Record<GroupRole, { label: string; tone: "primary" | "neutral" }> = {
  OWNER: { label: "オーナー", tone: "primary" },
  ADMIN: { label: "管理者", tone: "primary" },
  MEMBER: { label: "メンバー", tone: "neutral" },
};

export default function GroupSettingsPage() {
  const router = useRouter();
  const params = useParams<{ groupId: string }>();
  const groupId = params.groupId;

  const [group, setGroup] = useState<Group | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(PALETTE[0].color);
  const [iconUrl, setIconUrl] = useState<string | undefined>(undefined);
  const [memberQuery, setMemberQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [invitations, setInvitations] = useState<GroupInvitation[]>([]);
  const [newInviteUrl, setNewInviteUrl] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getGroup(groupId), getInvitations(groupId)])
      .then(([g, invs]) => {
        setGroup(g);
        setName(g.name);
        setColor(g.color);
        setIconUrl(g.iconUrl);
        setInvitations(invs);
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [groupId, router]);

  const refresh = async () => {
    const [g, invs] = await Promise.all([getGroup(groupId), getInvitations(groupId)]);
    setGroup(g);
    setName(g.name);
    setColor(g.color);
    setIconUrl(g.iconUrl);
    setInvitations(invs);
  };

  const handleCreateInvite = async () => {
    try {
      const inv = await createInvitation(groupId);
      setNewInviteUrl(inv.url);
      setInvitations((prev) => [inv, ...prev]);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "招待リンクの作成に失敗しました");
    }
  };

  const handleCopyInvite = (url: string) => {
    navigator.clipboard.writeText(url).then(() => toast.success("コピーしました"));
  };

  const handleRevoke = async (invitationId: string) => {
    if (!confirm("この招待リンクを無効化しますか？")) return;
    try {
      await revokeInvitation(groupId, invitationId);
      toast.success("招待リンクを無効化しました");
      setInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
      if (newInviteUrl) {
        const revoked = invitations.find((inv) => inv.id === invitationId);
        if (revoked && newInviteUrl === revoked.url) setNewInviteUrl(null);
      }
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "招待リンクの無効化に失敗しました");
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateGroup(groupId, { name, color, iconUrl: iconUrl ?? null });
      toast.success("グループを更新しました");
      await refresh();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "更新に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("本当にグループを削除しますか？")) return;
    try {
      await deleteGroup(groupId);
      toast.success("グループを削除しました");
      router.push("/dashboard");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "削除に失敗しました");
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    try {
      await addMember(groupId, normalizeEmail(inviteEmail));
      toast.success("メンバーを追加しました");
      setInviteEmail("");
      await refresh();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "メンバー追加に失敗しました");
    }
  };

  const handleRemove = async (userId: string) => {
    if (!confirm("このメンバーを除外しますか？")) return;
    try {
      await removeMember(groupId, userId);
      toast.success("メンバーを除外しました");
      await refresh();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "メンバー除外に失敗しました");
    }
  };

  if (!group) return <RouteLoading text="グループ設定を読み込み中..." withShell />;

  const normalizedQuery = memberQuery.trim().toLowerCase();
  const visibleMembers = normalizedQuery
    ? group.members.filter((m) => m.name.toLowerCase().includes(normalizedQuery))
    : group.members;

  return (
    <AppShell>
      <PageHeader
        title="グループ設定"
        description={group.name}
        back={{ href: "/expense/history", label: "支出履歴" }}
      />

      <div className="max-w-3xl space-y-4">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
        >
          <Card
            title="基本情報"
            footer={
              <Button type="submit" loading={loading}>
                変更を保存
              </Button>
            }
          >
            <div className="space-y-5">
              <TextField label="グループ名" required value={name} onChange={setName} />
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

        {/* 多人数のサークルでも招待・追加が25人の一覧の下に埋もれないよう、招待リンクを先に置く */}
        <Card
          padding="none"
          title="招待リンク"
          info="リンクを受け取った人がグループに参加できます"
          actions={
            <Button size="sm" leftIcon={<Link2 size={14} />} onClick={handleCreateInvite}>
              リンクを発行
            </Button>
          }
        >
          {newInviteUrl && (
            <div className="border-b border-slate-100 bg-primary-50/60 px-4 py-3 sm:px-5">
              <p className="mb-1.5 text-xs font-bold text-primary-800">発行しました</p>
              <div className="flex gap-2">
                <Input readOnly value={newInviteUrl} aria-label="発行した招待リンク" onFocus={(e) => e.target.select()} />
                <Button variant="outline" className="shrink-0" leftIcon={<Copy size={14} />} onClick={() => handleCopyInvite(newInviteUrl)}>
                  コピー
                </Button>
              </div>
            </div>
          )}
          {invitations.length > 0 ? (
            <List>
              {invitations.map((inv) => (
                <ListItem
                  key={inv.id}
                  title={<span className="font-mono text-xs">{inv.url}</span>}
                  description={inv.expiresAt ? `${new Date(inv.expiresAt).toLocaleDateString("ja-JP")} まで有効` : "有効期限なし"}
                  trailing={
                    <>
                      <Button variant="ghost" size="sm" onClick={() => handleCopyInvite(inv.url)}>
                        コピー
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleRevoke(inv.id)}>
                        無効化
                      </Button>
                    </>
                  }
                />
              ))}
            </List>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-slate-500 sm:px-5">招待リンクはありません</p>
          )}
        </Card>

        <Card
          padding="none"
          title="メンバー"
          description={`${group.members.length}人`}
        >
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
            <FormField label="メールアドレスで追加">
              <form
                noValidate
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleInvite();
                }}
              >
                <Input
                  type="email"
                  aria-label="追加するメンバーのメールアドレス"
                  placeholder="example@mail.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button type="submit" variant="outline" className="shrink-0" disabled={!inviteEmail.trim()}>
                  追加
                </Button>
              </form>
            </FormField>
          </div>
          {group.members.length > 10 && (
            <div className="border-b border-slate-100 px-4 py-3 sm:px-5">
              <Input
                type="search"
                aria-label="メンバーを名前で絞り込み"
                placeholder="名前で絞り込み"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
              />
            </div>
          )}
          <List>
            {visibleMembers.map((m) => {
              const role = m.role ? ROLE_LABEL[m.role] : undefined;
              return (
                <ListItem
                  key={m.id}
                  leading={<MemberAvatar name={m.name} color={m.color} avatarUrl={m.avatarUrl} size={32} />}
                  title={m.name}
                  trailing={
                    <>
                      {role && <Badge tone={role.tone}>{role.label}</Badge>}
                      <IconButton
                        aria-label={`${m.name}をグループから除外`}
                        tooltip="除外"
                        tooltipAlign="end"
                        tone="danger"
                        size="sm"
                        icon={<UserMinus size={16} />}
                        onClick={() => handleRemove(m.id)}
                      />
                    </>
                  }
                />
              );
            })}
          </List>
          {visibleMembers.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate-500 sm:px-5">該当するメンバーはいません</p>
          )}
        </Card>

        <Card title="グループの削除" className="border-red-200">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">支出もすべて削除され、元に戻せません。</p>
            <Button variant="dangerOutline" className="shrink-0" onClick={handleDelete}>
              グループを削除
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
