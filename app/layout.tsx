import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { SessionProvider } from "@/components/providers/SessionProvider";

export const metadata: Metadata = {
  title: { default: "MediTrack AI", template: "%s | MediTrack AI" },
  description: "Intelligent personal health management powered by AI",
  keywords: ["health", "wellness", "medical records", "AI health insights"],
  openGraph: {
    title: "MediTrack AI",
    description: "Intelligent personal health management powered by AI",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <SessionProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
              },
            }}
          />
        </SessionProvider>
      </body>
    </html>
  );
}
