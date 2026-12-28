/**
 * 画像ファイルを中央で正方形に切り抜き、指定サイズのJPEG Data URLにする。
 * プロフィール写真・グループアイコンで共通利用する。
 */
export function cropImageToSquareDataUrl(file: File, size = 200, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read error"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("load error"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas error"));
          return;
        }
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** アップロード画像の共通チェック。問題があればエラーメッセージを返す */
export function validateImageFile(file: File, maxBytes = 5 * 1024 * 1024): string | null {
  if (!file.type.startsWith("image/")) return "画像ファイルを選択してください";
  if (file.size > maxBytes) return `${Math.round(maxBytes / 1024 / 1024)}MB以下の画像を選択してください`;
  return null;
}
