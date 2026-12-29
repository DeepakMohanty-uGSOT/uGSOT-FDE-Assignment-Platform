import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const sora = localFont({
  src: "./fonts/sora-600.woff2",
  weight: "600",
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "FDE Assignments", template: "%s | FDE Assignments" },
  description: "Practical Python assignments for beginner Forward Deployed Engineers, by upGrad School of Technology.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
