import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Attire Signal",
  description: "Weather-aware outfit recommendations from camera check-ins"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
