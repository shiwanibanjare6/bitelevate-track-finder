import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "BitElevate Track Finder", description: "Find the internship track that fits you." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
