import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseEdge Demo",
  description: "Mobile-first in-play microbet simulation demo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <body className="antialiased">{children}</body>
    </html>
  );
}
