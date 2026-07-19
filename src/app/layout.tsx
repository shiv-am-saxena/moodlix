"use client";
import "./globals.css";
import Navbar from "@/components/Navbar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased`}
    >
      <body className="min-h-screen bg-zinc-950 text-white">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
