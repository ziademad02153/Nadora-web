import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("http")
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped_bosta"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "transfer";

export interface OrderItem {
  productId: string;
  slug: string;
  sku?: string;
  nameAr: string;
  nameEn: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  firstName: string;
  lastName: string;
  phone: string;
  secondPhone?: string;
  email?: string;
  cityCode: string;
  cityId?: string;
  cityNameAr: string;
  cityNameEn: string;
  zoneId?: string;
  zone: string;
  zoneNameEn?: string;
  districtId?: string;
  districtNameAr?: string;
  districtNameEn?: string;
  streetAddress: string;
  secondLine?: string;
  buildingNumber: string;
  floor: string;
  apartment: string;
  isWorkAddress?: boolean;
  notes?: string;
  paymentMethod: PaymentMethod;
  transferReference?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  gifts?: {
    sku: string;
    nameAr: string;
    nameEn: string;
    quantity: number;
  }[];
  bostaOrderId?: string;
  bostaTrackingNumber?: string;
  bostaTrackingUrl?: string;
  bostaStatus?: string;
}
