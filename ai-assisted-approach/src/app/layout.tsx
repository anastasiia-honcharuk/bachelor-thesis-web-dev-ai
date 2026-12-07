import type { Metadata } from "next";
import { Oswald } from "next/font/google";
import "./globals.css";

// Condensed font for headings; "latin-ext" contains Czech letters (č, ř, ž, ...)
const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Trenérský portál",
  description: "Portál pro powerliftingového trenéra a jeho klienty",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={oswald.variable}>
      <body>{children}</body>
    </html>
  );
}
