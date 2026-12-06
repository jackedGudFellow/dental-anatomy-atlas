import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#090e18",
};

export const metadata: Metadata = {
  title: "DentAtlas 3D — Clinical Head, Neck & Dental Anatomy",
  description:
    "Interactive 3D anatomical atlas for dental students featuring 243 Z-Anatomy structures, Wheeler-calibrated permanent dentition, TMJ articulation, cranial nerves, vasculature, salivary glands, local anesthesia blocks, and OSCE quizzes.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DentAtlas 3D",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
