"use client";

import { normalizeEmail } from "@/lib/halfWidth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LogOut } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ColorPalette from "@/components/ui/ColorPalette";
import FormField from "@/components/ui/FormField";
import ImagePicker from "@/components/ui/ImagePicker";
import MemberAvatar from "@/components/ui/MemberAvatar";
import TextField from "@/components/ui/TextField";
import type { UserProfile } from "@/types";
import {
  isAuthenticated,
  getMe,
  updateMe,
  changePassword,
  logout,
  getCachedUser,
  ApiClientError,
} from "@/lib/apiClient";
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  normalizePassword,
  isPasswordLongEnough,
  isPasswordWithinBcryptLimit,
} from "@/lib/validation";

const AVATAR_COLORS = [
  { color: "#1f3a68", label: "ネイビー" },
  { color: "#2563eb", label: "ブルー" },
  { color: "#0891b2", label: "シアン" },
  { color: "#16a34a", label: "グリーン" },
  { color: "#ca8a04", label: "イエロー" },
  { color: "#ea580c", label: "オレンジ" },
  { color: "#dc2626", label: "レッド" },
  { color: "#db2777", label: "ピンク" },
  { color: "#9333ea", label: "パープル" },
  { color: "#c9a227", label: "ゴールド" },
];

export default function ProfilePage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [color, setColor] = useState(AVATAR_COLORS[0].color);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [avatarDirty, setAvatarDirty] = useState(false);
  const [userId, setUserId] = useState("u1");
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  // Google・GitHubだけで登録した人はパスワードを持たないので、「設定」として出す
  const [hasPassword, setHasPassword] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    // まずキャッシュから即座に表示し、API からも取得して更新
    const cached = getCachedUser();
    if (cached) {
      setName(cached.name);
      setEmail(cached.email);
      setColor(cached.color);
      setAvatarUrl(cached.avatarUrl);
      setAvatarDirty(false);
      setUserId(cached.id);
    }

    getMe()
      .then((user) => {
        setName(user.name);
        setEmail(user.email);
        setColor(user.color);
        setAvatarUrl(user.avatarUrl);
        setAvatarDirty(false);
        setUserId(user.id);
        setHasPassword(user.hasPassword !== false);
        setIsReady(true);
      })
      .catch(() => {
        // API 失敗してもキャッシュがあれば表示
        if (cached) {
          setIsReady(true);
        } else {
          router.replace("/login");
        }
      });

    // キャッシュがあれば先に表示
    if (cached) setIsReady(true);
  }, [router]);

  const handleAvatarChange = (dataUrl: string | undefined) => {
    setAvatarUrl(dataUrl);
    setAvatarDirty(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("名前を入力してください");
      return;
    }
    if (!email.trim()) {
      toast.error("メールアドレスを入力してください");
      return;
    }
    setSaving(true);
    try {
      const payload: Partial<UserProfile> = {
        id: userId,
        name: name.trim(),
        email: normalizeEmail(email),
        color,
      };
      if (avatarDirty) {
        payload.avatarUrl = avatarUrl;
      }
      await updateMe(payload);
      setAvatarDirty(false);
      toast.success("プロフィールを更新しました");
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("更新に失敗しました");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (hasPassword && !currentPassword.trim()) {
      toast.error("現在のパスワードを入力してください");
      return;
    }
    // サーバー側もnormalizePassword(trim)後の値をハッシュ化・保存するため、
    // 検証・一致確認・送信を全て同じ値(正規化後)で揃える。confirmPassword側の
    // 比較を生の値のまま行うと、newPasswordだけtrimした値と食い違い、
    // 実際には一致しているのに「一致しません」と誤判定してしまう。
    const trimmedNewPassword = normalizePassword(newPassword);
    if (!isPasswordLongEnough(newPassword)) {
      toast.error(`新しいパスワードは${MIN_PASSWORD_LENGTH}文字以上で入力してください`);
      return;
    }
    if (!isPasswordWithinBcryptLimit(newPassword)) {
      toast.error(`新しいパスワードは${MAX_PASSWORD_BYTES}バイト以下で入力してください`);
      return;
    }
    if (trimmedNewPassword !== normalizePassword(confirmPassword)) {
      toast.error("新しいパスワードが一致しません");
      return;
    }
    setChangingPassword(true);
    try {
      await changePassword(currentPassword, trimmedNewPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(hasPassword ? "パスワードを変更しました" : "パスワードを設定しました");
      setHasPassword(true);
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("パスワードの変更に失敗しました");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("ログアウトしました");
      router.push("/home");
    } catch {
      // 認証Cookieの破棄に失敗した場合、成功したと見せかけると
      // 認証状態が残ったまま「ログアウトできた」と誤認させてしまうため、
      // 失敗を明示して再試行を促す。
      toast.error("ログアウトに失敗しました。通信状態を確認して再度お試しください");
    }
  };

  if (!isReady) return <RouteLoading text="プロフィールを読み込み中..." withShell />;

  return (
    <AppShell>
      <PageHeader
        title="マイページ"
        actions={
          <Button variant="outline" leftIcon={<LogOut size={16} />} onClick={handleLogout}>
            ログアウト
          </Button>
        }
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
            title="プロフィール"
            footer={
              <Button type="submit" loading={saving}>
                変更を保存
              </Button>
            }
          >
            <div className="space-y-5">
              <FormField label="写真" optional>
                <ImagePicker
                  preview={<MemberAvatar name={name || "?"} color={color} avatarUrl={avatarUrl} size={64} />}
                  hasImage={Boolean(avatarUrl)}
                  onChange={handleAvatarChange}
                />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="名前" required placeholder="名前を入力" value={name} onChange={setName} />
                <TextField
                  label="メールアドレス"
                  required
                  type="email"
                  placeholder="example@example.com"
                  value={email}
                  onChange={setEmail}
                />
              </div>
              <FormField label="アイコンの色">
                <ColorPalette value={color} onChange={setColor} colors={AVATAR_COLORS} aria-label="アイコンの色" />
              </FormField>
            </div>
          </Card>
        </form>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void handleChangePassword();
          }}
        >
          <Card
            title={hasPassword ? "パスワード変更" : "パスワード設定"}
            info={hasPassword ? undefined : "設定すると、メールアドレスとパスワードでもログインできます"}
            footer={
              <Button type="submit" loading={changingPassword}>
                {hasPassword ? "パスワードを変更" : "パスワードを設定"}
              </Button>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {hasPassword && (
              <TextField
                className="sm:col-span-2"
                label="現在のパスワード"
                required
                type="password"
                autoComplete="current-password"
                placeholder="現在のパスワードを入力"
                value={currentPassword}
                onChange={setCurrentPassword}
                disabled={changingPassword}
              />
              )}
              <TextField
                label="新しいパスワード"
                required
                type="password"
                autoComplete="new-password"
                placeholder={`${MIN_PASSWORD_LENGTH}文字以上で入力`}
                value={newPassword}
                onChange={setNewPassword}
                disabled={changingPassword}
              />
              <TextField
                label="新しいパスワード（確認）"
                required
                type="password"
                autoComplete="new-password"
                placeholder="もう一度入力"
                value={confirmPassword}
                onChange={setConfirmPassword}
                disabled={changingPassword}
              />
            </div>
          </Card>
        </form>
      </div>
    </AppShell>
  );
}
