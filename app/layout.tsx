import type { Metadata, Viewport } from "next";
import { Fredoka, Inter_Tight, Young_Serif } from "next/font/google";
import "./globals.css";

// Font ekosistem WYNNSEA (sama dengan portfolio): Inter Tight untuk UI, Young Serif untuk judul.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  subsets: ["latin"],
  weight: "400",
});

// Fredoka hanya dipakai untuk caption di dalam photo strip (canvas).
const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://photobooth.wynnsea.my.id"),
  title: "Photobooth by Wynnsea",
  description:
    "Photobooth online gratis dari Wynnsea: foto pakai kamera, pilih frame karakter chibi favoritmu, lalu download.",
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#F5FAFD",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${interTight.variable} ${youngSerif.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden bg-background font-sans text-ink selection:bg-sea-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
