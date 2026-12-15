export type ProductCategory = "gel" | "salt" | "bundle";

export interface Product {
  id: string;
  slug: string;
  sku: string;
  category: ProductCategory;
  name: {
    ar: string;
    en: string;
  };
  subtitle: {
    ar: string;
    en: string;
  };
  price: number;
  compareAtPrice?: number;
  weightOrVolume: {
    ar: string;
    en: string;
  };
  washesCount?: number;
  stock: number;
  badge?: {
    ar: string;
    en: string;
    tone: "crimson" | "citrus" | "leaf" | "navy";
  };
  image: string;
  description: {
    ar: string;
    en: string;
  };
  ingredients: {
    ar: string;
    en: string;
  };
  usage: {
    ar: string;
    en: string;
  };
  highlights: {
    ar: string[];
    en: string[];
  };
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "nadora-gel-750",
    slug: "nadora-dishwasher-gel",
    sku: "bo-2123231",
    category: "gel",
    name: {
      ar: "جل نادورا (منظف وملمع)",
      en: "NadoRa Dishwasher Gel (2-in-1)",
    },
    subtitle: {
      ar: "منظف + ملمع • بديل للكبسولات والبودر • يكفي +40 غسلة • يحتاج إلى وجود ملح",
      en: "Detergent + Rinse Aid • Replaces Capsules & Powder • 40+ Washes",
    },
    price: 240,
    compareAtPrice: 325,
    weightOrVolume: {
      ar: "750 مل",
      en: "750 ml",
    },
    washesCount: 40,
    stock: 120,
    badge: {
      ar: "جديد • 2 في 1",
      en: "NEW • 2-in-1",
      tone: "leaf",
    },
    image: "/images/gel-citrus.jpg",
    description: {
      ar: "جل نادورا (منظف وملمع) للتغلب على أصعب الدهون وأيضاً لتلميع وتجفيف المواعين، فهو يقوم بوظيفة المسحوق والزيت معاً. حجمه 750 مل ويكفي أكثر من 40 غسلة بدون الاحتياج لوجود ملمع إضافي معاه.",
      en: "NadoRa 2-in-1 Dishwasher Gel cuts through stubborn grease while polishing and drying your dishes—performing the role of both detergent and rinse aid. Its 750 ml bottle lasts for over 40 washes with no separate rinse aid required.",
    },
    ingredients: {
      ar: "مواد فعالة سطحية غير أيونية، إنزيمات مذيبة للدهون والبروتينات، عوامل تلميع وتجفيف سريعة، خلاصة الحمضيات المنعشة، وماء منزوع الأيونات (آمن على الزجاج والمعادن).",
      en: "Non-ionic surfactants, grease & protein-dissolving enzymes, fast-dry polishing agents, natural citrus fragrance extract, and deionized water (safe for glass and stainless steel).",
    },
    usage: {
      ar: "يتم وضع القليل من جل نادورا في درج المسحوق في باب الغسالة (من 15 إلى 25 مل حسب درجة الاتساخ)، مثل باقي مساحيق غسالة الأطباق. يجب التأكد من وجود ملح في خزان الملح لكي يعمل الجل جيداً.",
      en: "Pour 15–25 ml of NadoRa Gel into your dishwasher's detergent dispenser drawer depending on load soil level. Ensure dishwasher salt is present in the salt reservoir for optimal performance.",
    },
    highlights: {
      ar: [
        "يغني عن استخدام الكبسولات والملمع، ولكن يحتاج إلى وجود ملح في الغسالة",
        "يكفي أكثر من 40 غسلة",
        "آمن على جميع خامات الأواني المطبخية",
        "برائحة الحمضيات المنعشة",
      ],
      en: [
        "Replaces both detergent & rinse aid",
        "Lasts for 40+ wash cycles",
        "Protects & polishes glass and steel",
        "Refreshing citrus scent",
      ],
    },
  },
  {
    id: "nadora-salt-1500",
    slug: "nadora-dishwasher-salt",
    sku: "bst-578377",
    category: "salt",
    name: {
      ar: "ملح نادورا لغسالة الأطباق",
      en: "NadoRa Dishwasher Salt",
    },
    subtitle: {
      ar: "كريستالات عالية النقاء • حماية من الترسبات الكلسية",
      en: "High-Purity Crystals • Anti-Limescale Protection",
    },
    price: 200,
    compareAtPrice: 275,
    weightOrVolume: {
      ar: "1.5 كجم",
      en: "1.5 KG",
    },
    stock: 150,
    badge: {
      ar: "جودة 100%",
      en: "100% Pure",
      tone: "navy",
    },
    image: "/images/salt-classic.jpg",
    description: {
      ar: "ملح نادورا لغسالة الأطباق لمنع التجيير ومنع الترسبات الكلسية والأملاح المعدنية من الترسب على الأجزاء الداخلية للغسالة. عالي النقاء ومطابق للمواصفات، ويعيش أطول فترة ممكنة في الغسالة.",
      en: "NadoRa Dishwasher Salt prevents water spots, limescale buildup, and mineral deposits on your dishwasher's internal components. Ultra-pure, standard-compliant crystals engineered to last longer in the salt tank.",
    },
    ingredients: {
      ar: "كلوريد صوديوم نقي مكرر خالي من الشوائب والمواد المضادة للتكتل، بحجم حبيبات مثالي لإذابة متوازنة.",
      en: "100% refined pure sodium chloride, free of impurities and anti-caking additives, granulated for balanced dissolution.",
    },
    usage: {
      ar: "يوضع الملح في خزان الملح المخصص له بداخل غسالة الأطباق حتى يتم ملء الخزان، ويجب التأكد أن الخزان به ماء، حتى يذوب الملح بشكل سليم. تكرر العملية عند إضاءة لمبة الملح.",
      en: "Fill the dedicated salt reservoir inside your dishwasher. Ensure water is present in the tank so the salt dissolves properly. Refill whenever the salt indicator light turns on.",
    },
    highlights: {
      ar: [
        "يمنع التجيير وبقع المياه على الأكواب",
        "يحمي الأجزاء الداخلية والسخان من الكلس",
        "متوافق مع جميع الغسالات",
        "يعيش أطول فترة ممكنة",
      ],
      en: [
        "Prevents cloudiness & water spots",
        "Protects internal heater & pipes from scale",
        "Balanced brine dissolution",
        "Long-lasting 1.5 KG pack",
      ],
    },
  },
  {
    id: "nadora-salt-lemon-1500",
    slug: "nadora-dishwasher-salt-lemon",
    sku: "bst-731410",
    category: "salt",
    name: {
      ar: "ملح نادورا برائحة الليمون",
      en: "NadoRa Lemon Dishwasher Salt",
    },
    subtitle: {
      ar: "حماية من التجيير + انتعاش الليمون الطبيعي",
      en: "Anti-Limescale + Fresh Lemon Zest",
    },
    price: 220,
    compareAtPrice: 295,
    weightOrVolume: {
      ar: "1.5 كجم",
      en: "1.5 KG",
    },
    stock: 95,
    badge: {
      ar: "برائحة الليمون",
      en: "Lemon Scent",
      tone: "citrus",
    },
    image: "/images/salt-lemon.jpg",
    description: {
      ar: "ملح نادورا لغسالة الأطباق برائحة الليمون المنعشة، يمنع التجيير والترسبات الكلسية والأملاح المعدنية من الترسب على الأجزاء الداخلية للغسالة مع ترك رائحة ليمون نظيفة ومنعشة داخل الغسالة.",
      en: "NadoRa Dishwasher Salt infused with a crisp lemon scent. Prevents limescale and mineral deposits on your dishwasher's interior while leaving a clean, refreshing citrus aroma after every cycle.",
    },
    ingredients: {
      ar: "كلوريد صوديوم نقي عالي الجودة، مع خلاصة عطرية آمنة برائحة الليمون المنعش مناسبة لغسالات الأطباق.",
      en: "High-purity refined sodium chloride infused with dishwasher-safe natural lemon fragrance.",
    },
    usage: {
      ar: "يوضع الملح في خزان الملح المخصص له بداخل غسالة الأطباق حتى يتم ملء الخزان، مع التأكد من وجود ماء داخل الخزان حتى يذوب الملح بشكل سليم. تكرر العملية عند إضاءة لمبة الملح.",
      en: "Pour into your dishwasher's salt compartment until full, making sure water is present so the salt dissolves properly. Refill when the salt indicator lights up.",
    },
    highlights: {
      ar: [
        "نقاء فائق يحمي الغسالة من الكلس",
        "يقضي على الروائح غير المرغوبة برائحة الليمون",
        "لا يترك أي أثر كيميائي على الأطباق",
        "حبيبات متجانسة سريعة الذوبان",
      ],
      en: [
        "Superior purity against limescale",
        "Eliminates odors with fresh lemon scent",
        "Zero residue on glassware & cutlery",
        "Evenly granulated for smooth flow",
      ],
    },
  },
  {
    id: "nadora-bundle-classic",
    slug: "nadora-classic-bundle",
    sku: "bst-477838",
    category: "bundle",
    name: {
      ar: "مجموعة نادورا (جل + ملح)",
      en: "NadoRa Essentials Bundle (Gel + Salt)",
    },
    subtitle: {
      ar: "عرض التوفير • عبوة جل 750 مل + عبوة ملح 1.5 كجم",
      en: "Value Pack • 750 ml Gel + 1.5 KG Salt",
    },
    price: 380,
    compareAtPrice: 525,
    weightOrVolume: {
      ar: "2.3 كجم",
      en: "2.3 KG",
    },
    washesCount: 40,
    stock: 80,
    badge: {
      ar: "وفّر 145 ج.م",
      en: "SAVE 145 EGP",
      tone: "leaf",
    },
    image: "/images/bundle-classic.jpg",
    description: {
      ar: "مجموعة نادورا هي ما يكفي غسالتك للحفاظ على الأجزاء الداخلية للغسالة، والاستمتاع بأفضل نتيجة ممكنة من نظافة المواعين. تتكون من عبوة جل نادورا (اثنين في واحد) 750 مل بتكفي أكثر من 40 غسلة + عبوة ملح غسالة أطباق نادورا 1.5 كجم.",
      en: "Everything your dishwasher needs to protect its internal parts and deliver spotless, sparkling dishes. Includes 1× NadoRa 2-in-1 Gel (750 ml, 40+ washes) and 1× NadoRa Dishwasher Salt (1.5 KG).",
    },
    ingredients: {
      ar: "عبوة جل نادورا (منظف وملمع 750 مل) + عبوة ملح نادورا عالي النقاء (1.5 كجم).",
      en: "1× NadoRa 2-in-1 Dishwasher Gel (750 ml) + 1× NadoRa High-Purity Dishwasher Salt (1.5 KG).",
    },
    usage: {
      ar: "املأ خزان الملح بملح نادورا وتأكد من وجود ماء به، ثم استخدم 15–25 مل من جل نادورا في درج المسحوق مع كل غسلة للحصول على نظافة ولمعان مثالي.",
      en: "Fill the salt reservoir with NadoRa Salt (ensuring water is present), then add 15–25 ml of NadoRa Gel to the dispenser per wash for effortless shine.",
    },
    highlights: {
      ar: [
        "خصم 60 ج.م عن الشراء الفردي",
        "منظومة متكاملة: تنظيف + تلميع + حماية",
        "تكفي أكثر من 40 غسلة",
        "لا تحتاج شراء ملمع إضافي",
      ],
      en: [
        "Save 60 EGP compared to single items",
        "Complete system: Clean + Shine + Protect",
        "Over 40 wash cycles",
        "No extra rinse aid needed",
      ],
    },
  },
  {
    id: "nadora-bundle-lemon",
    slug: "nadora-lemon-bundle",
    sku: "bst-698446",
    category: "bundle",
    name: {
      ar: "مجموعة نادورا رائحة الليمون",
      en: "NadoRa Lemon Fresh Bundle (Gel + Salt)",
    },
    subtitle: {
      ar: "عرض خاص • جل 750 مل + ملح برائحة الليمون 1.5 كجم",
      en: "Special Offer • 750 ml Gel + 1.5 KG Lemon Salt",
    },
    price: 395,
    compareAtPrice: 550,
    weightOrVolume: {
      ar: "2.3 كجم",
      en: "2.3 KG",
    },
    washesCount: 40,
    stock: 75,
    badge: {
      ar: "الأكثر مبيعاً • وفّر 155 ج.م",
      en: "BESTSELLER • SAVE 155 EGP",
      tone: "citrus",
    },
    image: "/images/bundle-lemon.jpg",
    description: {
      ar: "مجموعة نادورا رائحة الليمون هي ما يكفي غسالتك للحفاظ على الأجزاء الداخلية للغسالة والاستمتاع بأفضل نتيجة ممكنة من نظافة المواعين، بالإضافة إلى لمسة الليمون المنعشة في الملح.",
      en: "The complete dishwasher care kit with an uplifting lemon twist. Combines NadoRa 2-in-1 Gel (750 ml, 40+ washes) with NadoRa Lemon Dishwasher Salt (1.5 KG) for spotless dishes and a fresh machine.",
    },
    ingredients: {
      ar: "عبوة جل نادورا (منظف وملمع 750 مل) + عبوة ملح نادورا برائحة الليمون (1.5 كجم).",
      en: "1× NadoRa 2-in-1 Dishwasher Gel (750 ml) + 1× NadoRa Lemon Dishwasher Salt (1.5 KG).",
    },
    usage: {
      ar: "املأ خزان الملح بملح نادورا بالليمون مع التأكد من وجود ماء، واستخدم 15–25 مل من الجل في كل دورة غسيل.",
      en: "Fill the salt tank with NadoRa Lemon Salt (with water present) and dose 15–25 ml of Gel into the dispenser every cycle.",
    },
    highlights: {
      ar: [
        "خصم 65 ج.م عن الشراء الفردي",
        "انتعاش الليمون في كل دورة غسيل",
        "حماية كاملة للغسالة ولمعان للأكواب",
        "يكفي أكثر من 40 غسلة",
      ],
      en: [
        "Save 65 EGP compared to single items",
        "Crisp lemon freshness every cycle",
        "Full machine protection & glass shine",
        "Over 40 wash cycles",
      ],
    },
  },
];

export const SITE_DEFAULTS = {
  companyNameAr: "نادوفا للتجارة والصناعة ش.ش.و",
  companyNameEn: "Nadova For Trading & Industry (LLC)",
  taxId: "775-604-399",
  commercialReg: "50495",
  companyAddressAr: "الحي السابع، 6 أكتوبر، الجيزة، مصر",
  companyAddressEn: "7th District, 6th of October, Giza, Egypt",
  brandName: "NadoRa",
  email: "info@nadora-eg.com",
  whatsappNumber: "201515142920",
  facebookUrl: "https://www.facebook.com/share/1EDoZaawBW/",
  tiktokUrl: "https://www.tiktok.com/@nadora_egypt?_r=1&_t=ZS-9BhFRbERez6",
  shippingFee: 75, // Tiered: <340 -> 75, 340..499 -> 50, >=500 -> 0 (Free)
  deliveryEtaAr: "من يوم إلى 3 أيام عمل",
  deliveryEtaEn: "1 to 3 business days",
  transferInfoAr: "تحويل فودافون كاش / إنستاباي: 01000000000 (باسم شركة نادوفا)",
  transferInfoEn: "Vodafone Cash / InstaPay: 01000000000 (NADOVA)",
};

/**
 * Tiered shipping based on order subtotal before shipping:
/**
 * Year-End 2026 Offer: Free shipping on all orders!
 */
export function calculateShippingFee(_subtotal: number): number {
  return 0;
}

/**
 * Year-End 2026 multi-pack pricing tiers per product.
 */
export function calculateCartItemTotal(
  productId: string,
  quantity: number,
  unitPrice: number
): number {
  if (quantity <= 0) return 0;

  // Classic Bundle: 1 = 380, 2 = 630
  if (productId === "nadora-bundle-classic") {
    const pairs = Math.floor(quantity / 2);
    const rem = quantity % 2;
    return pairs * 630 + rem * 380;
  }

  // Lemon Bundle: 1 = 395, 2 = 660
  if (productId === "nadora-bundle-lemon") {
    const pairs = Math.floor(quantity / 2);
    const rem = quantity % 2;
    return pairs * 660 + rem * 395;
  }

  // Gel: 1 = 240, 2 = 420, 3 = 510
  if (productId === "nadora-gel-750") {
    const threes = Math.floor(quantity / 3);
    const rem = quantity % 3;
    return threes * 510 + (rem === 2 ? 420 : rem === 1 ? 240 : 0);
  }

  // Classic Salt: 1 = 200, 2 = 350, 3 = 450
  if (productId === "nadora-salt-1500") {
    const threes = Math.floor(quantity / 3);
    const rem = quantity % 3;
    return threes * 450 + (rem === 2 ? 350 : rem === 1 ? 200 : 0);
  }

  // Lemon Salt: 1 = 220, 2 = 370, 3 = 460
  if (productId === "nadora-salt-lemon-1500") {
    const threes = Math.floor(quantity / 3);
    const rem = quantity % 3;
    return threes * 460 + (rem === 2 ? 370 : rem === 1 ? 220 : 0);
  }

  return unitPrice * quantity;
}

export interface EarnedGift {
  sku: string;
  nameAr: string;
  nameEn: string;
  quantity: number;
}

/**
 * December Gifts Rules:
 * - Every 4 gel bottles -> 1 free gel (bo-2123231)
 * - Every 3 classic salt -> 1 free classic salt (bst-578377)
 * - Every 3 lemon salt -> 1 free classic salt (bst-578377)
 * - Bundle + any non-bundle product -> 1 free classic salt (bst-578377)
 * - 2+ bundles -> 1 free classic salt (bst-578377) (one gift only, not two)
 */
export function calculateDecemberGifts(
  items: { productId: string; quantity: number }[]
): EarnedGift[] {
  let gelQty = 0;
  let saltClassicQty = 0;
  let saltLemonQty = 0;
  let bundleQty = 0;

  for (const item of items) {
    if (item.productId === "nadora-gel-750") gelQty += item.quantity;
    else if (item.productId === "nadora-salt-1500") saltClassicQty += item.quantity;
    else if (item.productId === "nadora-salt-lemon-1500") saltLemonQty += item.quantity;
    else if (
      item.productId === "nadora-bundle-classic" ||
      item.productId === "nadora-bundle-lemon"
    ) {
      bundleQty += item.quantity;
    }
  }

  const freeGel = Math.floor(gelQty / 4);
  let freeClassicSalt =
    Math.floor(saltClassicQty / 3) + Math.floor(saltLemonQty / 3);

  const nonBundleQty = gelQty + saltClassicQty + saltLemonQty;
  if (bundleQty >= 1 && nonBundleQty >= 1) {
    freeClassicSalt += 1;
  }
  if (bundleQty >= 2) {
    freeClassicSalt += 1;
  }

  const gifts: EarnedGift[] = [];
  if (freeGel > 0) {
    gifts.push({
      sku: "bo-2123231",
      nameAr: "عبوة جل هدية",
      nameEn: "Free Gel Bottle",
      quantity: freeGel,
    });
  }
  if (freeClassicSalt > 0) {
    gifts.push({
      sku: "bst-578377",
      nameAr: "عبوة ملح سادة هدية",
      nameEn: "Free Classic Salt",
      quantity: freeClassicSalt,
    });
  }
  return gifts;
}
