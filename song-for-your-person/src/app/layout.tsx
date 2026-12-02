import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import Link from "next/link";
import { TestModeBanner } from "@/components/TestModeBanner";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Song for Your Person – a personalised song in minutes",
  description:
    "Tell us about someone you love and we'll write and produce a catchy, one-of-a-kind song just for them.",
};

export const viewport: Viewport = { themeColor: "#e8457c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="bg-party flex min-h-full flex-col">
        <TestModeBanner />
        <header className="mx-auto flex w-full max-w-2xl items-center px-4 pt-5">
          <Link href="/" className="font-display text-xl font-semibold tracking-tight">
            <span aria-hidden>🎶 </span>Song for Your Person
          </Link>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-4">{children}</main>
        <footer className="pb-6 text-center text-xs text-ink-soft">
          Every song is original, written fresh just for your person.
        </footer>
      </body>
    </html>
  );
}
