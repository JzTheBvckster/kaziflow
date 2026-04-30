import type { Metadata } from "next";
import "../src/index.css";
import "../src/features/dashboard/dashboard.css";

export const metadata: Metadata = {
  title: "KaziFlow",
  description: "Workspace, project, and task tracking for teams.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
