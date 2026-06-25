import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Screenplay — Professional Screenwriting App",
  description: "Write, format, and export screenplays in your browser",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-zinc-950 text-white">
        {children}
      </body>
    </html>
  );
}
