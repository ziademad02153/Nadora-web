import type { Metadata } from "next";
import { Cairo, Outfit } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import NadoraChatWidget from "@/components/NadoraChatWidget";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "NadoRa | نادورا — نظافة الجيل القادم، اليوم",
  description:
    "نادورا من نادوفا للتجارة والصناعة — جل غسالات الأطباق 2 في 1 (منظف وملمع) وملح غسالة الأطباق عالي النقاء وبرائحة الليمون.",
  keywords: [
    "نادورا",
    "غسالة الاطباق",
    "مسحوق",
    "جل غسالات اطباق",
    "ملح غسالة اطباق",
    "منتجات مصرية",
    "NadoRa",
    "NADOVA",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFD] text-[#07112E]">
        <StoreProvider>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
          <NadoraChatWidget />
        </StoreProvider>
      </body>
    </html>
  );
}
