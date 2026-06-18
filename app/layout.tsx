import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ministry of Student Survival | Official Portal",
  description: "Official government portal for post-examination trauma assessment and recovery. For Amina.",
  icons: { icon: '/favicon.ico' },
};

import { NavigationGuard } from "./NavigationGuard";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <NavigationGuard />
        {children}
      </body>
    </html>
  );
}
