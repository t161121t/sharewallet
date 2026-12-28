import { definePreview } from "@storybook/nextjs-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { Noto_Sans_JP } from "next/font/google";
import "../src/app/globals.css";

// アプリ本体(src/app/layout.tsx)と同じフォントをStorybookでも読み込む
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story) => (
      <div className={`${notoSansJp.variable} font-sans text-slate-900`}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    // App Router(next/navigation)のuseRouter・usePathnameをStorybook側でモックする
    nextjs: { appDirectory: true },
    layout: "padded",
    backgrounds: {
      options: {
        canvas: { name: "キャンバス(アプリ背景)", value: "#f5f7fa" },
        white: { name: "白", value: "#ffffff" },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: { test: "todo" },
  },
  initialGlobals: {
    backgrounds: { value: "canvas" },
  },
});
