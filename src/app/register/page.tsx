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
import { register, ApiClientError } from "@/lib/apiClient";
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  isPasswordLongEnough,
  isPasswordWithinBcryptLimit,
} from "@/lib/validation";

const OAUTH_ERRORS: Record<string, string> = {
  oauth_failed: "外部アカウントでのログインに失敗しました。もう一度お試しください",
  oauth_cancelled: "ログインがキャンセルされました",
  oauth_unavailable: "このログイン方法は現在使えません",
  oauth_email_required: "確認済みのメールアドレスがあるアカウントでログインしてください",
  oauth_rate_limited: "試行回数が多すぎます。しばらくしてからお試しください",
};

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const newErrors: { name?: string; email?: string; password?: string } = {};
    if (!name.trim()) newErrors.name = "名前を入力してください";
    if (!email.trim()) newErrors.email = "メールアドレスを入力してください";
    if (!password.trim()) newErrors.password = "パスワードを入力してください";
    else if (!isPasswordLongEnough(password))
      newErrors.password = `パスワードは${MIN_PASSWORD_LENGTH}文字以上で入力してください`;
    else if (!isPasswordWithinBcryptLimit(password))
      newErrors.password = `パスワードは${MAX_PASSWORD_BYTES}バイト以下で入力してください`;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await register(name, normalizeEmail(email), password);
      toast.success("登録が完了しました。ログインしてください。");
      const redirect = searchParams.get("redirect");
      router.push(redirect ? `/login?redirect=${encodeURIComponent(sanitizeNextPath(redirect))}` : "/login");
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("登録に失敗しました");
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
          void handleRegister();
        }}
      >
        <TextField
          label="名前"
          required
          autoComplete="name"
          placeholder="山田 太郎"
          value={name}
          onChange={(v) => {
            setName(v);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
          error={errors.name}
        />
        <TextField
          label="メールアドレス"
          required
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
          required
          type="password"
          autoComplete="new-password"
          placeholder="パスワードを入力"
          hint={`${MIN_PASSWORD_LENGTH}文字以上`}
          value={password}
          onChange={(v) => {
            setPassword(v);
            if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
          }}
          error={errors.password}
        />
        <Button type="submit" size="lg" fullWidth loading={loading} className="mt-2">
          アカウントを作成
        </Button>
      </form>
    </>
  );
}

export default function RegisterPage() {
  return (
    <AuthLayout
      title="新規登録"
      description="アカウントを作成してください"
      note={
        <>
          登録済みの方は{" "}
          <Link href="/login" className="font-bold text-primary-700 hover:underline" aria-label="ログイン画面へ">
            ログイン
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-80" />}>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
