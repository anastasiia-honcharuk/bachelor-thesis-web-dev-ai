import "./globals.css";
import { Russo_One } from "next/font/google";


const russoOne = Russo_One({
  weight: '400',
  subsets: ['latin'],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={russoOne.className}>
      <body>
        {children}
      </body>
    </html>
  );
}