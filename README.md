# NadoRa (نادورا) — E-Commerce Platform

Official direct-to-consumer (D2C) e-commerce storefront for **NadoRa**, a dishwasher care brand by **NADOVA For Trading & Industry (LLC)**.

## Overview

NadoRa is a full-stack Arabic-first (RTL) e-commerce web application engineered for high-conversion product discovery, automated order fulfillment, and real-time customer support.

### Core Capabilities
- **Product Catalog & 3D Showcase:** Dedicated product pages and interactive 3D-styled product stages for NadoRa 2-in-1 Dishwasher Gel, Pure Salt, Lemon Salt, and Value Bundles.
- **Dynamic Cart, Tiered Shipping & Promotional Gifts:** Real-time subtotal calculation, tiered Bosta shipping rules, and automatic December gift eligibility calculation mapped to warehouse SKUs.
- **Direct Bosta Fulfillment Integration:** 3-level official Egyptian address hierarchy (Governorate → City/Zone → District) synced with Bosta Fulfillment API v1, automatic warehouse order dispatch upon checkout, and live shipment tracking.
- **Persistent Order Storage:** Server-side order persistence and tracking lookup backed by PostgreSQL (Supabase).
- **AI Product Assistant:** Floating 3D-branded chat widget powered by Groq LLM with a strict brand knowledge base, fallback responses, and guardrails.
- **SEO & Production Hardening:** Dynamic XML sitemap, `robots.txt`, OpenGraph/Twitter metadata, JSON-LD Organization schema, and HTTP security headers.

## Architecture & Technology Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide React
- **Fulfillment & Logistics:** Bosta Fulfillment REST API v1 (`/zones`, `/orders`, SKU-level mapping)
- **Database:** Supabase (PostgreSQL)
- **AI Assistant:** Groq Chat Completions API (`openai/gpt-oss-120b`) with deterministic fallback
- **Deployment & Edge:** Vercel + Custom Domain DNS (`nadora-eg.com`)
