import type { Metadata, Viewport } from "next";
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "KROMA — Cute Web Photobooth",
  description:
    "Photobooth online yang lucu: filter kamera live, frame karakter anime & kartun, dan export PNG instan.",
};

export const viewport: Viewport = {
  themeColor: "#FFF5F9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakartaSans.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden bg-background font-sans text-ink selection:bg-blush-200 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
