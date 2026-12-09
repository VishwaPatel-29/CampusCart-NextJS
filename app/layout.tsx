import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusCart | Your Campus. Your Marketplace.",
  description:
    "Buy, sell and exchange books, electronics, furniture and more with students on CampusCart.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#faf9f5] text-[#171717] font-sans">
        {children}
      </body>
    </html>
  );
}
