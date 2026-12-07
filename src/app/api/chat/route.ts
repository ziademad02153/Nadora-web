import { NextRequest, NextResponse } from "next/server";
import { INITIAL_PRODUCTS, SITE_DEFAULTS } from "@/lib/products";

const SYSTEM_PROMPT = `أنت المساعد الذكي الرسمي لمتجر "نادورا" (NadoRa) التابع لشركة نادوفا للتجارة والصناعة.
مهمتك الوحيدة هي مساعدة العملاء والرد على أسئلتهم حول منتجات نادورا، أسعارها، مكوناتها، طريقة استخدامها، الشحن، هدايا ديسمبر، والدفع فقط.

قواعد صارمة:
1. أجب باللغة العربية بأسلوب ودود، مختصر، واحترافي.
2. ممنوع استخدام جداول Markdown (مثل |---|) أو علامات النجمة (**). استخدم نقاط بسيطة ومنظمة (•) فقط.
3. اعتمد فقط على المعلومات الرسمية التالية، ولا تخترع أي أسعار أو مواصفات غير موجودة:

المنتجات الرسمية (أسعار ديسمبر 2026):
${INITIAL_PRODUCTS.map(
  (p, i) =>
    `${i + 1}. ${p.name.ar} (${p.weightOrVolume.ar}) — السعر: ${p.price} ج.م${
      p.compareAtPrice ? ` (بدلاً من ${p.compareAtPrice} ج.م)` : ""
    } | كود بوسطة (SKU): ${p.sku}
   - الوصف: ${p.description.ar}
   - المكونات: ${p.ingredients.ar}
   - طريقة الاستخدام: ${p.usage.ar}`
).join("\n\n")}

الشحن المحسوب على العميل (بقيمة الطلب قبل الشحن، وليس بعدد العبوات):
• أقل من 340 ج.م: 75 ج.م
• من 340 إلى أقل من 500 ج.م: 50 ج.م
• 500 ج.م وأكثر: شحن مجاني
• مدة التوصيل: عبر شركة بوسطة (Bosta) لجميع محافظات مصر خلال 1 إلى 3 أيام عمل.
• الدفع: كاش عند الاستلام فقط (Cash on Delivery).

هدايا ديسمبر (تتكرر مع الكمية):
• كل 4 عبوات جل -> عبوة جل هدية (SKU: bo-2123231)
• كل 3 عبوات ملح سادة -> عبوة ملح سادة هدية (SKU: bst-578377)
• كل 3 عبوات ملح ليمون -> عبوة ملح سادة هدية (SKU: bst-578377)
• مجموعة + أي منتج آخر (غير مجموعة) -> عبوة ملح سادة هدية (SKU: bst-578377)
• مجموعتان (سادة أو ليمون) -> عبوة ملح سادة هدية واحدة فقط (SKU: bst-578377)

بيانات الشركة والتواصل:
• الشركة: ${SITE_DEFAULTS.companyNameAr}
• السجل التجاري: ${SITE_DEFAULTS.commercialReg} | التسجيل الضريبي: ${SITE_DEFAULTS.taxId}
• واتساب / هاتف خدمة العملاء: 01515142920
• البريد الإلكتروني: ${SITE_DEFAULTS.email}

4. إذا سأل المستخدم عن أي معلومة غير موجودة في البيانات المتاحة أعلاه، أو سؤال خارج نطاق منتجات نادورا والشحن، اعتذر بلطف واطلب منه التواصل مباشرة مع خدمة عملاء نادورا على الرقم / واتساب: 01515142920.`;

/**
 * Static fallback responder used if GROQ_API_KEY is missing, rate-limited, or unreachable.
 */
function getStaticFallbackReply(userText: string): string {
  const q = userText.toLowerCase();

  if (q.includes("سعر") || q.includes("اسعار") || q.includes("أسعار") || q.includes("بكام") || q.includes("كم")) {
    return [
      "أسعار منتجات نادورا الرسمية:",
      "• جل غسالة الأطباق (750 مل): 170 ج.م (بدلاً من 200 ج.م)",
      "• ملح غسالة الأطباق سادة (1.5 كجم): 130 ج.م (بدلاً من 150 ج.م)",
      "• ملح غسالة الأطباق برائحة الليمون (1.5 كجم): 140 ج.م (بدلاً من 170 ج.م)",
      "• مجموعة سادة (جل + ملح سادة): 280 ج.م (بدلاً من 330 ج.م)",
      "• مجموعة ليمون (جل + ملح ليمون): 300 ج.م (بدلاً من 370 ج.م)",
    ].join("\n");
  }

  if (q.includes("شحن") || q.includes("توصيل") || q.includes("بوسطة") || q.includes("دفع") || q.includes("كاش")) {
    return [
      "تفاصيل الشحن والدفع في نادورا:",
      "• الشحن عبر بوسطة لجميع المحافظات خلال 1–3 أيام عمل.",
      "• أقل من 340 ج.م: 75 ج.م",
      "• من 340 إلى أقل من 500 ج.م: 50 ج.م",
      "• 500 ج.م وأكثر: شحن مجاني",
      "• الدفع: كاش عند الاستلام فقط.",
    ].join("\n");
  }

  if (q.includes("هدية") || q.includes("هدايا") || q.includes("عرض") || q.includes("ديسمبر")) {
    return [
      "هدايا ديسمبر على طلبات نادورا:",
      "• كل 4 عبوات جل: عبوة جل هدية",
      "• كل 3 عبوات ملح سادة أو ليمون: عبوة ملح سادة هدية",
      "• مجموعة + أي منتج آخر: عبوة ملح سادة هدية",
      "• مجموعتان (سادة أو ليمون): عبوة ملح سادة هدية واحدة",
    ].join("\n");
  }

  if (q.includes("استخدام") || q.includes("ازاي") || q.includes("طريقة") || q.includes("جرعة")) {
    return [
      "طريقة استخدام منتجات نادورا:",
      "• الجل (2 في 1): ضع 15–25 مل في درج المسحوق حسب درجة الاتساخ (يغني عن المسحوق والملمع).",
      "• الملح: املأ خزان الملح وتأكد من وجود ماء به لأن سنسور الغسالة يقرأ محلول الملح.",
    ].join("\n");
  }

  return "أهلاً بك في نادورا! للاستفسار عن أي تفاصيل إضافية، يمكنك التواصل مباشرة مع خدمة عملاء نادورا على رقم / واتساب: 01515142920.";
}

export async function POST(req: NextRequest) {
  let lastUserText = "";
  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages.slice(-8) : [];

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    lastUserText = typeof lastUserMsg?.content === "string" ? lastUserMsg.content : "";

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ reply: getStaticFallbackReply(lastUserText) });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.3,
        max_tokens: 450,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ reply: getStaticFallbackReply(lastUserText) });
    }

    const data = await res.json();
    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      getStaticFallbackReply(lastUserText);

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ reply: getStaticFallbackReply(lastUserText) });
  }
}
