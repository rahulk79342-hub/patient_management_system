import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Management",
  description: "Patient CRUD app with Next.js, Tailwind CSS, and MongoDB"
};

export default function RootLayout({ children }: { children: React.ReactNode; }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
