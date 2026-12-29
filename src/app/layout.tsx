import type { Metadata } from "next";
import { Syne, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-code",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "DevGig | Hire Vetted Coders & Showcase Engineering Works",
  description:
    "Developer profiles, verified tech skills, live project portfolios, gig job board, and real-time hire availability.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const unreadNotifications = session
    ? await prisma.notification.count({
        where: { userId: session.userId, read: false },
      })
    : 0;

  return (
    <html
      lang="en"
      className={`dark ${outfit.variable} ${syne.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#09080f] text-slate-100 antialiased selection:bg-fuchsia-500/30 selection:text-fuchsia-100">
        <Navbar
          username={session?.username ?? null}
          role={session?.role ?? null}
          unreadNotifications={unreadNotifications}
        />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}