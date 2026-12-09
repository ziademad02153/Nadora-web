"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Menu, X, PackageSearch } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import NadoraLogo from "./NadoraLogo";

export default function Navbar() {
  const { lang, t, cartCount, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/#products", label: t.nav.products },
    { href: "/#formula", label: t.nav.formula },
    { href: "/track", label: t.nav.track },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#050E26]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center transition-opacity hover:opacity-90"
          >
            <NadoraLogo variant="light" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              if (link.href === "/#products") {
                const subLinks = [
                  { id: "all", label: t.shop.filterAll },
                  { id: "bundle", label: t.shop.filterBundle },
                  { id: "gel", label: t.shop.filterGel },
                  { id: "salt", label: t.shop.filterSalt },
                ];
                return (
                  <div key={link.href} className="relative group">
                    <Link
                      href={link.href}
                      className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-white/12 text-[#F5C438]"
                          : "text-white/80 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                    <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute top-full start-0 pt-2 z-50 min-w-[200px]">
                      <div className="rounded-xl border border-white/15 bg-[#050E26] p-1.5 shadow-xl">
                        {subLinks.map((sub) => (
                          <Link
                            key={sub.id}
                            href="/#products"
                            onClick={() => {
                              sessionStorage.setItem("nadora_filter", sub.id);
                              window.dispatchEvent(
                                new CustomEvent("nadora:filter", { detail: sub.id })
                              );
                            }}
                            className="block rounded-lg px-3 py-2 text-xs font-bold text-white/85 hover:bg-white/10 hover:text-[#F5C438] transition"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-white/12 text-[#F5C438]"
                      : "text-white/80 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-lg bg-[#F5C438] px-4 py-2 text-sm font-extrabold text-[#050E26] transition hover:bg-[#ffd55c] cursor-pointer"
              aria-label="Open Cart"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">
                {lang === "ar" ? "السلة" : "Cart"}
              </span>
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#050E26] px-1.5 text-[11px] font-extrabold text-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-white/15 bg-white/10 p-2 text-white"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="border-t border-white/10 py-3 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <React.Fragment key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-semibold text-white/90 hover:bg-white/10"
                    >
                      {link.label}
                    </Link>
                    {link.href === "/#products" && (
                      <div className="flex flex-col gap-0.5 ps-5 pb-1">
                        {[
                          { id: "all", label: t.shop.filterAll },
                          { id: "bundle", label: t.shop.filterBundle },
                          { id: "gel", label: t.shop.filterGel },
                          { id: "salt", label: t.shop.filterSalt },
                        ].map((sub) => (
                          <Link
                            key={sub.id}
                            href="/#products"
                            onClick={() => {
                              sessionStorage.setItem("nadora_filter", sub.id);
                              window.dispatchEvent(
                                new CustomEvent("nadora:filter", { detail: sub.id })
                              );
                              setMobileOpen(false);
                            }}
                            className="rounded-lg px-3 py-1.5 text-xs font-bold text-white/70 hover:bg-white/10 hover:text-[#F5C438]"
                          >
                            • {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </React.Fragment>
                ))}
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <PackageSearch className="h-4 w-4 text-[#F5C438]" />
                  {t.nav.track}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
