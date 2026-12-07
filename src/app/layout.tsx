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
  metadataBase: new URL("https://www.nadora-eg.com"),
  title: "NadoRa | نادورا — نظافة الجيل القادم، اليوم",
  description:
    "نادورا من نادوفا للتجارة والصناعة — جل غسالات الأطباق 2 في 1 (منظف وملمع بديل الكبسولات والبودر) وملح غسالة الأطباق عالي النقاء وبرائحة الليمون.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: "https://www.nadora-eg.com",
    siteName: "NadoRa | نادورا",
    title: "NadoRa | نادورا — نظافة الجيل القادم، اليوم",
    description:
      "جل غسالات الأطباق 2 في 1 (منظف وملمع) وملح غسالة الأطباق عالي النقاء من نادوفا للتجارة والصناعة.",
    images: [
      {
        url: "/images/hero-banner.png",
        width: 1080,
        height: 1920,
        alt: "NadoRa Dishwasher Care",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NadoRa | نادورا — نظافة الجيل القادم، اليوم",
    description:
      "جل غسالات الأطباق 2 في 1 (منظف وملمع) وملح غسالة الأطباق عالي النقاء.",
    images: ["/images/hero-banner.png"],
  },
  keywords: [
    "نادورا",
    "غسالة الاطباق",
    "جل غسالات اطباق",
    "بديل الكبسولات",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "NadoRa — نادورا",
              legalName: "نادوفا للتجارة والصناعة ش.ش.و",
              url: "https://www.nadora-eg.com",
              logo: "https://www.nadora-eg.com/images/logo-clean.png",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+20-1515142920",
                contactType: "customer service",
                areaServed: "EG",
                availableLanguage: ["Arabic", "English"],
              },
            }),
          }}
        />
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
