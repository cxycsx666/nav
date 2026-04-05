import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI\u5bfc\u822a\u7f51\u7ad9",
  description: "\u5e38\u7528\u7ad9\u70b9\u5206\u7c7b\u5bfc\u822a",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
