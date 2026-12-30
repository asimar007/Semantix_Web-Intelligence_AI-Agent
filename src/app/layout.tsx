import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Semantix - Web Intelligence AI Agent",
  description:
    "Transform any website into a searchable knowledge base with advanced AI processing, semantic search, and intelligent content extraction.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      {/* Extensions such as Grammarly add attributes to <body> before hydration. */}
      <body className={inter.className} suppressHydrationWarning>
        <div className="md:flex">
          <Sidebar />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
