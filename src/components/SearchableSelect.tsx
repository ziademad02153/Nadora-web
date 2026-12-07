"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";

export interface SearchableOption {
  value: string;
  label: string;
  searchExtra?: string;
}

function normalizeArabic(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

interface SearchableSelectProps {
  label: string;
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchableSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "اكتب للبحث...",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normQuery = normalizeArabic(query);

  const filtered = normQuery
    ? options
        .filter((o) => {
          const hay = normalizeArabic(`${o.label} ${o.searchExtra || ""}`);
          return hay.includes(normQuery);
        })
        .sort((a, b) => {
          const aStarts = normalizeArabic(a.label).startsWith(normQuery) ? 0 : 1;
          const bStarts = normalizeArabic(b.label).startsWith(normQuery) ? 0 : 1;
          return aStarts - bStarts;
        })
    : options;

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-bold text-[#55637A] mb-1.5">
        {label}
      </label>

      <div className="relative">
        <input
          type="text"
          value={open ? query : selected?.label || ""}
          placeholder={open ? placeholder : selected?.label || placeholder}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          className="w-full rounded-xl border border-[#E5EAF2] bg-[#F8FAFD] pe-9 ps-3.5 py-3 text-sm font-semibold text-[#050E26] focus:border-[#050E26] focus:bg-white focus:outline-none transition"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            if (!open) setQuery("");
            setOpen((prev) => !prev);
          }}
          className="absolute inset-y-0 end-0 flex items-center pe-3 text-[#55637A] cursor-pointer"
          aria-label={label}
        >
          {open ? <Search className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="absolute z-40 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-[#E5EAF2] bg-white p-1.5 shadow-xl">
          {filtered.length === 0 ? (
            <p className="px-3 py-2.5 text-xs font-semibold text-[#55637A]">
              لا توجد نتائج مطابقة
            </p>
          ) : (
            filtered.slice(0, 80).map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(opt.value);
                    setQuery("");
                    setOpen(false);
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-start text-xs sm:text-sm font-bold transition cursor-pointer ${
                    isSelected
                      ? "bg-[#050E26] text-[#F5C438]"
                      : "text-[#050E26] hover:bg-[#F8FAFD]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
