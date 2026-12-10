"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Bot, Loader2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const QUICK_QUESTIONS = [
  "إيه هي منتجات نادورا؟",
  "العبوة بتكفي كام غسلة؟",
  "أشتري المجموعة ولا الجل لوحده؟",
  "ينفع لغسالات إيه؟",
  "نادورا متوفرة فين وإزاي أطلب؟",
];

export default function NadoraChatWidget() {
  const { isCartOpen } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "أهلاً بك في نادورا! أنا مساعدك الذكي، اسألني عن أي منتج، الأسعار، طريقة الاستخدام، أو الشحن.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "السؤال ده محتاج حد من الفريق، تقدر تتواصل معانا على واتساب نادورا: 01515142920",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "السؤال ده محتاج حد من الفريق، تقدر تتواصل معانا على واتساب نادورا: 01515142920",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (isCartOpen) return null;

  return (
    <>
      {/* Floating 3D Logo Trigger (No box, no border, no background) */}
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.12, rotateY: 16, rotateX: -8 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        aria-label="مساعد نادورا الذكي"
        className="fixed bottom-4 start-5 z-50 flex flex-col items-center justify-center bg-transparent border-0 p-0 shadow-none cursor-pointer focus:outline-none"
        style={{ perspective: 800 }}
      >
        <div className="relative h-12 w-24">
          {!imgError ? (
            <Image
              src="/images/nadora-chat-3d.png"
              alt="NadoRa AI"
              fill
              sizes="96px"
              className="object-contain drop-shadow-[0_10px_18px_rgba(5,14,38,0.5)]"
              onError={() => setImgError(true)}
            />
          ) : (
            <Bot className="h-9 w-9 text-[#F5C438] drop-shadow-lg" />
          )}
        </div>
        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#050E26] px-2.5 py-0.5 text-[10px] font-extrabold text-[#F5C438] shadow-md ring-1 ring-white/15 whitespace-nowrap">
          ✨ المساعد الذكي
        </span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 start-3 end-3 sm:end-auto sm:start-5 sm:bottom-24 sm:w-96 z-50 flex flex-col max-h-[75vh] overflow-hidden rounded-3xl border border-[#050E26]/15 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#050E26] px-4 py-3.5 text-white">
              <div className="flex items-center gap-3">
                <div className="relative h-8 w-16 shrink-0">
                  {!imgError ? (
                    <Image
                      src="/images/nadora-chat-3d.png"
                      alt="NadoRa AI"
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  ) : (
                    <Bot className="h-6 w-6 text-[#F5C438] m-1" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold leading-tight">
                    مساعد نادورا الذكي
                  </h3>
                  <p className="text-[11px] text-[#F5C438]">
                    متاح للرد على استفسارات المنتجات
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-xl p-1.5 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="إغلاق المحادثة"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFD] p-4 max-h-[52vh] min-h-[240px]"
            >
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      m.role === "user"
                        ? "bg-[#050E26] text-white rounded-ee-sm"
                        : "bg-white text-[#050E26] border border-[#E5EAF2] rounded-es-sm shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E5EAF2] bg-white px-3.5 py-2 text-xs text-[#55637A]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1FA44B]" />
                    <span>جاري الكتابة...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Questions */}
            <div className="flex flex-wrap gap-1.5 border-t border-[#E5EAF2] bg-white px-3 py-2.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="rounded-full border border-[#E5EAF2] bg-[#F8FAFD] px-3 py-1.5 text-[11px] font-bold leading-none text-[#050E26] hover:border-[#050E26] transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-[#E5EAF2] bg-white p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اسأل عن منتجات نادورا..."
                className="flex-1 rounded-xl border border-[#E5EAF2] bg-[#F8FAFD] px-3.5 py-2.5 text-xs sm:text-sm text-[#050E26] focus:border-[#050E26] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5C438] text-[#050E26] transition hover:bg-[#ffd55c] disabled:opacity-50 cursor-pointer"
                aria-label="إرسال"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
