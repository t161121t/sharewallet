"use client";

import { normalizeEmail } from "@/lib/halfWidth";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AuthLayout from "@/components/layout/AuthLayout";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import SocialLoginButtons from "@/components/ui/SocialLoginButtons";
import Alert from "@/components/ui/Alert";
import { sanitizeNextPath } from "@/lib/safeRedirect";
import { login, ApiClientError } from "@/lib/apiClient";

const OAUTH_ERRORS: Record<string, string> = {
  oauth_failed: "外部アカウントでのログインに失敗しました。もう一度お試しください",
  oauth_cancelled: "ログインがキャンセルされました",
  oauth_unavailable: "このログイン方法は現在使えません",
  oauth_email_required: "確認済みのメールアドレスがあるアカウントでログインしてください",
  oauth_rate_limited: "試行回数が多すぎます。しばらくしてからお試しください",
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email.trim()) newErrors.email = "メールアドレスを入力してください";
    if (!password.trim()) newErrors.password = "パスワードを入力してください";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await login(normalizeEmail(email), password);
      toast.success("ログインしました");
      const redirect = searchParams.get("redirect");
      router.push(sanitizeNextPath(redirect));
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("ログインに失敗しました");
      }
    } finally {
      setLoading(false);
    }
  };

  const oauthError = OAUTH_ERRORS[searchParams.get("error") ?? ""];

  return (
    <>
      {oauthError && (
        <Alert tone="danger" className="mb-4">
          {oauthError}
        </Alert>
      )}
      <SocialLoginButtons next={searchParams.get("redirect")} className="mb-4" />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void handleLogin();
        }}
      >
        <TextField
          label="メールアドレス"
          type="email"
          autoComplete="email"
          placeholder="example@example.com"
          value={email}
          onChange={(v) => {
            setEmail(v);
            if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
          }}
          error={errors.email}
        />
        <TextField
          label="パスワード"
          type="password"
          autoComplete="current-password"
          placeholder="パスワードを入力"
          value={password}
          onChange={(v) => {
            setPassword(v);
            if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
          }}
          error={errors.password}
        />
        <Button type="submit" size="lg" fullWidth loading={loading} className="mt-2">
          ログイン
        </Button>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout
      title="ログイン"
      note={
        <>
          はじめての方は{" "}
          <Link href="/register" className="font-bold text-primary-700 hover:underline" aria-label="新規登録画面へ">
            新規登録
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-56" />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
