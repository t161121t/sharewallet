"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Clock, Link2Off } from "lucide-react";
import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import GroupAvatar from "@/components/ui/GroupAvatar";
import Spinner from "@/components/ui/Spinner";
import type { InvitationInfo } from "@/types";
import { ApiClientError, acceptInvitation, getInvitationInfo, isAuthenticated } from "@/lib/apiClient";

type PageState = "loading" | "valid" | "invalid" | "expired" | "joined";

export default function InvitePage() {
  const router = useRouter();
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [state, setState] = useState<PageState>("loading");
  const [info, setInfo] = useState<InvitationInfo | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    getInvitationInfo(token)
      .then((data) => {
        setInfo(data);
        setState("valid");
      })
      .catch((e) => {
        if (e instanceof ApiClientError && e.status === 410) {
          setState("expired");
        } else {
          setState("invalid");
        }
      });
  }, [token]);

  const handleJoin = async () => {
    if (!isAuthenticated()) {
      router.push(`/login?redirect=/invite/${token}`);
      return;
    }
    setJoining(true);
    try {
      const result = await acceptInvitation(token);
      toast.success(`「${result.groupName}」に参加しました`);
      router.push("/dashboard");
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) {
        router.push(`/login?redirect=/invite/${token}`);
      } else {
        toast.error(e instanceof ApiClientError ? e.message : "参加に失敗しました");
      }
    } finally {
      setJoining(false);
    }
  };

  return (
    <AuthLayout>
      {state === "loading" && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-500">
          <Spinner size={24} className="text-primary" />
          <p className="text-sm">読み込み中...</p>
        </div>
      )}

      {(state === "invalid" || state === "expired") && (
        <EmptyState
          icon={state === "expired" ? <Clock size={22} /> : <Link2Off size={22} />}
          title={state === "expired" ? "招待リンクの有効期限が切れています" : "無効な招待リンクです"}
          description="新しいリンクをオーナーに発行してもらってください。"
          action={
            <Button href="/dashboard" variant="outline" size="sm">
              ホームへ
            </Button>
          }
        />
      )}

      {state === "valid" && info && (
        <div className="flex flex-col items-center text-center">
          <p className="text-xs font-bold tracking-wider text-primary-600">グループへの招待</p>
          <GroupAvatar name={info.groupName} color={info.groupColor} iconUrl={info.groupIconUrl} size={64} className="mt-4" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">{info.groupName}</h1>
          <p className="mt-1 text-sm text-slate-500">
            メンバー {info.memberCount} 人・{info.createdByName} さんから
          </p>
          {info.expiresAt && (
            <p className="mt-1 text-xs text-slate-400">{new Date(info.expiresAt).toLocaleDateString("ja-JP")} まで有効</p>
          )}

          <div className="mt-6 w-full">
            <Button size="lg" fullWidth onClick={handleJoin} loading={joining}>
              {isAuthenticated() ? "このグループに参加する" : "ログインして参加する"}
            </Button>
            {!isAuthenticated() && (
              <p className="mt-4 text-sm text-slate-600">
                アカウントをお持ちでない方は{" "}
                <Link href={`/register?redirect=/invite/${token}`} className="font-bold text-primary-700 hover:underline">
                  新規登録
                </Link>
              </p>
            )}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
