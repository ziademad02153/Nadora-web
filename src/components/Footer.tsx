"use client";

import React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { WhatsAppIcon, FacebookIcon, TikTokIcon } from "./SocialIcons";
import { useStore } from "@/context/StoreContext";
import { SITE_DEFAULTS } from "@/lib/products";
import NadoraLogo from "./NadoraLogo";

export default function Footer() {
  const { lang, t } = useStore();

  return (
    <footer className="bg-[#050E26] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4">
            <NadoraLogo variant="light" showSlogan slogan={t.slogan} />
            <p className="max-w-md text-sm leading-relaxed text-white/75">
              {t.footer.desc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:${SITE_DEFAULTS.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10"
              >
                <Mail className="h-3.5 w-3.5 text-[#F5C438]" />
                {SITE_DEFAULTS.email}
              </a>
              <a
                href={`https://wa.me/${SITE_DEFAULTS.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-[#4ADE80]" />
                WhatsApp
              </a>
              <a
                href={SITE_DEFAULTS.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10"
              >
                <FacebookIcon className="h-3.5 w-3.5 text-[#60A5FA]" />
                Facebook
              </a>
              <a
                href={SITE_DEFAULTS.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10"
              >
                <TikTokIcon className="h-3.5 w-3.5 text-[#F5C438]" />
                TikTok
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-[#F5C438] mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link href="/#products" className="hover:text-white transition">
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white transition">
                  {t.nav.track}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-sm font-bold text-[#F5C438] mb-4">
              {t.footer.policies}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link href="/faq" className="hover:text-white transition">
                  {t.footer.faq}
                </Link>
              </li>
              <li>
                <Link
                  href="/policies#privacy"
                  className="hover:text-white transition"
                >
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href="/policies#returns"
                  className="hover:text-white transition"
                >
                  {t.footer.returns}
                </Link>
              </li>
              <li>
                <Link
                  href="/policies#terms"
                  className="hover:text-white transition"
                >
                  {t.footer.terms}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55">
          <p>{t.footer.rights}</p>
          <p className="font-latin text-center">
            {lang === "ar"
              ? `سجل تجاري: ${SITE_DEFAULTS.commercialReg} • تسجيل ضريبي: ${SITE_DEFAULTS.taxId}`
              : `CR: ${SITE_DEFAULTS.commercialReg} • Tax ID: ${SITE_DEFAULTS.taxId}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
