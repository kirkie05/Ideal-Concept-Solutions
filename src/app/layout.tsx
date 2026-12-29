import type { Metadata } from "next";
import "./globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransitionProvider } from "@/components/motion/PageTransitionProvider";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { CurtainPreloader } from "@/components/motion/CurtainPreloader";

export const metadata: Metadata = {
  title: {
    default: "Ideal Concept Solutions — Studio Thinking. Live Sound.",
    template: "%s · Ideal Concept Solutions",
  },
  description:
    "Professional audio engineering, live sound production, audiovisual integration, consultancy and practical audio education from Lagos, Nigeria.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Roboto+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#06080b] text-[#f3f5f8] antialiased">
        <MotionProvider>
          <PageTransitionProvider>
            <CurtainPreloader />
            <CustomCursor />
            {children}
          </PageTransitionProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
