import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DentAtlas 3D — Clinical Head, Neck & Dental Anatomy",
  description:
    "Interactive 3D anatomical atlas for dental students featuring all 22 skull bones, 32 permanent teeth, TMJ articulation, cranial nerves (CN V/VII/IX/X/XII), local anesthesia blocks, and head/jaw musculature.",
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
