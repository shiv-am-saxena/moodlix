"use client";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Provider } from "react-redux";
import store from "@/store/store";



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
      <head>
        <title>Moodlix</title>
      </head>
      <body className="min-h-screen bg-zinc-950 text-white">
        <Provider store={store}>
          <Navbar />
          <main>{children}</main>
        </Provider>
      </body>
    </html>
  );
}
