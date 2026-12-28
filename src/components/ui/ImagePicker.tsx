"use client";

import { useRef, type ReactNode } from "react";
import toast from "react-hot-toast";
import { cropImageToSquareDataUrl, validateImageFile } from "@/lib/image";
import Button from "./Button";

type ImagePickerProps = {
  /** プレビュー(アバターなど) */
  preview: ReactNode;
  /** 画像が設定済みか(「削除」ボタンの表示に使う) */
  hasImage: boolean;
  onChange: (dataUrl: string | undefined) => void;
  hint?: string;
};

/** 画像を選んで正方形に切り抜き、Data URLで返す。プロフィール写真・グループアイコンで共通 */
export default function ImagePicker({ preview, hasImage, onChange, hint = "JPG・PNG、5MBまで" }: ImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      toast.error(error);
      return;
    }
    try {
      onChange(await cropImageToSquareDataUrl(file));
    } catch {
      toast.error("画像の読み込みに失敗しました");
    }
  };

  return (
    <div className="flex items-center gap-4">
      {preview}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            画像を選択
          </Button>
          {hasImage && (
            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => onChange(undefined)}>
              削除
            </Button>
          )}
        </div>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}
