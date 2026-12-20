import localFont from "next/font/local";
import BagDrawer from "@/components/BagDrawer";
import Footer from "@/components/Footer";
import Announce from "@/components/Announce";
import Header from "@/components/Header";
import Splash, { SPLASH_SCRIPT } from "@/components/Splash";
import { StoreProvider } from "@/components/Store";
import { getItems } from "@/lib/store";
import "./globals.css";

const italiana = localFont({ src: "./fonts/Italiana.woff2", variable: "--font-italiana", weight: "400" });
const hanken = localFont({ src: "./fonts/HankenGrotesk.woff2", variable: "--font-hanken", weight: "400 700" });

export const revalidate = 5; // picks up changes to prices.csv within seconds
export const metadata = {
  title: { default: "Loria Glamor", template: "%s | Loria Glamor" },
  description: "Dresses, sets, tops, menswear and jewellery from Loria Glamor.",
};
export const viewport = { themeColor: "#fffbf3", viewportFit: "cover" };

export default async function RootLayout({ children }) {
  return (
    <html lang="en" className={`${italiana.variable} ${hanken.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
        <Splash />
        <StoreProvider items={await getItems()}>
          <a href="#main" className="fixed top-3 left-3 z-50 -translate-y-24 bg-wine px-5 py-3 text-cream focus:translate-y-0">
            Skip to content
          </a>
          <Announce />
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
          <BagDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
