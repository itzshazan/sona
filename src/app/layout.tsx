import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { ThemeSync } from "@/components/ThemeSync";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Synora — Where Research Lives, Breathes, and Reproduces",
  description:
    "AI-powered research assistant that converts scientific papers into executable, verifiable, and shareable research workflows.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Synora — AI-Powered Research Assistant",
    description:
      "Convert scientific papers into executable, verifiable, and shareable research workflows.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#0a0a1a",
          colorInputBackground: "#0d0d20",
          colorInputText: "#ffffff",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "bg-[#0a0a1a]/80 backdrop-blur-xl border border-purple-primary/15 shadow-2xl shadow-purple-primary/5",
          headerTitle: "text-white",
          headerSubtitle: "text-gray-400",
          socialButtonsBlockButton: "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10",
          formButtonPrimary: "bg-purple-primary hover:bg-purple-dark",
          footerActionLink: "text-purple-light hover:text-purple-primary",
          formFieldInput: "bg-[#0d0d20] border-purple-primary/15 text-white",
          formFieldLabel: "text-gray-400",
          dividerLine: "bg-purple-primary/10",
          dividerText: "text-gray-600",
        },
      }}
    >
      <html lang="en" className="dark" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-t-primary`}
        >
          <ThemeSync />
          <ToastProvider>{children}</ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
