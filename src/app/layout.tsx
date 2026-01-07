import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { clsx } from "clsx";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    title: "ColdHook AI | 3x Your Reply Rates",
    description: "Generate hyper-personalized cold email hooks from LinkedIn profiles in seconds.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={clsx(inter.className, "min-h-screen bg-slate-50 antialiased selection:bg-brand-100")}>{children}</body>
        </html>
    );
}
