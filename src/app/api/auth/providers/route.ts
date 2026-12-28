import { NextResponse } from "next/server";
import { getConfiguredProviders } from "@/lib/oauth";

/** GET /api/auth/providers - 使えるソーシャルログイン(環境変数が設定済みのもの) */
export async function GET() {
  return NextResponse.json(getConfiguredProviders());
}
