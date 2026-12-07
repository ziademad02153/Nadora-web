"use client";

import React from "react";
import HeroSection from "@/components/HeroSection";
import TrustMarquee from "@/components/TrustMarquee";
import ProductsShowcase from "@/components/ProductsShowcase";
import FormulaShowcase from "@/components/FormulaShowcase";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustMarquee />
      <ProductsShowcase />
      <FormulaShowcase />
    </>
  );
}
