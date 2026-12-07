export interface BostaCity {
  code: string;
  nameAr: string;
  nameEn: string;
  zones: { nameAr: string; nameEn: string }[];
}

// Structured to match Bosta Egypt City & Zone naming for seamless API sync
export const BOSTA_CITIES: BostaCity[] = [
  {
    code: "EG-01",
    nameAr: "القاهرة",
    nameEn: "Cairo",
    zones: [
      { nameAr: "مدينة نصر", nameEn: "Nasr City" },
      { nameAr: "مصر الجديدة", nameEn: "Heliopolis" },
      { nameAr: "المعادي", nameEn: "Maadi" },
      { nameAr: "التجمع الخامس / القاهرة الجديدة", nameEn: "New Cairo" },
      { nameAr: "الزمالك", nameEn: "Zamalek" },
      { nameAr: "المقطم", nameEn: "Mokattam" },
      { nameAr: "شبرا", nameEn: "Shubra" },
      { nameAr: "حلوان", nameEn: "Helwan" },
      { nameAr: "الشروق / مدينتي", nameEn: "Shorouk / Madinaty" },
    ],
  },
  {
    code: "EG-02",
    nameAr: "الجيزة",
    nameEn: "Giza",
    zones: [
      { nameAr: "الدقي", nameEn: "Dokki" },
      { nameAr: "المهندسين", nameEn: "Mohandessin" },
      { nameAr: "الشيخ زايد", nameEn: "Sheikh Zayed" },
      { nameAr: "6 أكتوبر", nameEn: "6th of October" },
      { nameAr: "الهرم", nameEn: "Haram" },
      { nameAr: "فيصل", nameEn: "Faisal" },
      { nameAr: "حدائق الأهرام", nameEn: "Hadayek Al Ahram" },
    ],
  },
  {
    code: "EG-03",
    nameAr: "الإسكندرية",
    nameEn: "Alexandria",
    zones: [
      { nameAr: "سموحة", nameEn: "Smouha" },
      { nameAr: "سيدي جابر", nameEn: "Sidi Gaber" },
      { nameAr: "لوران / سان ستيفانو", nameEn: "Louran / San Stefano" },
      { nameAr: "محرم بك", nameEn: "Moharam Bek" },
      { nameAr: "ميامي / المنتزه", nameEn: "Miami / Montaza" },
      { nameAr: "العجمي", nameEn: "Agami" },
    ],
  },
  {
    code: "EG-04",
    nameAr: "القليوبية",
    nameEn: "Qalyubia",
    zones: [
      { nameAr: "بنها", nameEn: "Banha" },
      { nameAr: "شبرا الخيمة", nameEn: "Shubra El Kheima" },
      { nameAr: "العبور", nameEn: "Obour City" },
    ],
  },
  {
    code: "EG-05",
    nameAr: "الدقهلية",
    nameEn: "Dakahlia",
    zones: [
      { nameAr: "المنصورة", nameEn: "Mansoura" },
      { nameAr: "طلخا", nameEn: "Talkha" },
      { nameAr: "ميت غمر", nameEn: "Mit Ghamr" },
    ],
  },
  {
    code: "EG-06",
    nameAr: "الشرقية",
    nameEn: "Sharqia",
    zones: [
      { nameAr: "الزقازيق", nameEn: "Zagazig" },
      { nameAr: "العاشر من رمضان", nameEn: "10th of Ramadan" },
      { nameAr: "بلبيس", nameEn: "Belbeis" },
    ],
  },
  {
    code: "EG-07",
    nameAr: "الغربية",
    nameEn: "Gharbia",
    zones: [
      { nameAr: "طنطا", nameEn: "Tanta" },
      { nameAr: "المحلة الكبرى", nameEn: "El Mahalla El Kubra" },
    ],
  },
  {
    code: "EG-08",
    nameAr: "المنوفية",
    nameEn: "Monufia",
    zones: [
      { nameAr: "شبين الكوم", nameEn: "Shibin El Kom" },
      { nameAr: "مدينة السادات", nameEn: "Sadat City" },
    ],
  },
  {
    code: "EG-09",
    nameAr: "البحيرة",
    nameEn: "Beheira",
    zones: [
      { nameAr: "دمنهور", nameEn: "Damanhour" },
      { nameAr: "كفر الدوار", nameEn: "Kafr El Dawar" },
    ],
  },
  {
    code: "EG-10",
    nameAr: "كفر الشيخ",
    nameEn: "Kafr El Sheikh",
    zones: [
      { nameAr: "كفر الشيخ", nameEn: "Kafr El Sheikh" },
      { nameAr: "دسوق", nameEn: "Desouk" },
    ],
  },
  {
    code: "EG-11",
    nameAr: "دمياط",
    nameEn: "Damietta",
    zones: [
      { nameAr: "دمياط", nameEn: "Damietta" },
      { nameAr: "دمياط الجديدة", nameEn: "New Damietta" },
    ],
  },
  {
    code: "EG-12",
    nameAr: "بورسعيد",
    nameEn: "Port Said",
    zones: [
      { nameAr: "بورسعيد", nameEn: "Port Said" },
      { nameAr: "بورفؤاد", nameEn: "Port Fouad" },
    ],
  },
  {
    code: "EG-13",
    nameAr: "الإسماعيلية",
    nameEn: "Ismailia",
    zones: [{ nameAr: "الإسماعيلية", nameEn: "Ismailia" }],
  },
  {
    code: "EG-14",
    nameAr: "السويس",
    nameEn: "Suez",
    zones: [{ nameAr: "السويس", nameEn: "Suez" }],
  },
  {
    code: "EG-15",
    nameAr: "الفيوم",
    nameEn: "Fayoum",
    zones: [{ nameAr: "الفيوم", nameEn: "Fayoum" }],
  },
  {
    code: "EG-16",
    nameAr: "بني سويف",
    nameEn: "Beni Suef",
    zones: [{ nameAr: "بني سويف", nameEn: "Beni Suef" }],
  },
  {
    code: "EG-17",
    nameAr: "المنيا",
    nameEn: "Minya",
    zones: [{ nameAr: "المنيا", nameEn: "Minya" }],
  },
  {
    code: "EG-18",
    nameAr: "أسيوط",
    nameEn: "Assiut",
    zones: [{ nameAr: "أسيوط", nameEn: "Assiut" }],
  },
  {
    code: "EG-19",
    nameAr: "سوهاج",
    nameEn: "Sohag",
    zones: [{ nameAr: "سوهاج", nameEn: "Sohag" }],
  },
  {
    code: "EG-20",
    nameAr: "قنا",
    nameEn: "Qena",
    zones: [{ nameAr: "قنا", nameEn: "Qena" }],
  },
  {
    code: "EG-21",
    nameAr: "الأقصر",
    nameEn: "Luxor",
    zones: [{ nameAr: "الأقصر", nameEn: "Luxor" }],
  },
  {
    code: "EG-22",
    nameAr: "أسوان",
    nameEn: "Aswan",
    zones: [{ nameAr: "أسوان", nameEn: "Aswan" }],
  },
  {
    code: "EG-23",
    nameAr: "البحر الأحمر",
    nameEn: "Red Sea",
    zones: [
      { nameAr: "الغردقة", nameEn: "Hurghada" },
      { nameAr: "الجونة", nameEn: "El Gouna" },
    ],
  },
];
