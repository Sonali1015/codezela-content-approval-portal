import type { Metadata } from "next";
import "./globals.css";
import { PortalProvider } from "@/context/PortalContext";

export const metadata: Metadata = {
  title: "CodeZela Content Portal — Client Review & Approval",
  description:
    "Centralized social media content calendar, versioned artwork review, and client approval portal by Codezela Technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
