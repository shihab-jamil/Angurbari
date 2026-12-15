export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type DeliveryZone = "dhaka" | "outside_dhaka";

export type PaymentMethod = "cod" | "bkash" | "nagad";

export type PaymentStatus = "unpaid" | "pending_verification" | "paid";

export interface Category {
  id: string;
  name: string;
  name_bn: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductFaq {
  q: string;
  a: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  name_bn: string;
  slug: string;
  description: string;
  description_bn: string | null;
  price: number;
  compare_at_price: number | null;
  unit: string;
  stock_quantity: number;
  image_url: string;
  gallery_urls: string[];
  badge: string | null;
  care_guide: string | null;
  origin: string | null;
  variety: string;
  highlights: string[];
  specifications: Record<string, string>;
  delivery_info: string;
  guarantee_text: string;
  faqs: ProductFaq[];
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_name_bn: string | null;
  product_image: string | null;
  unit: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  district: string;
  delivery_zone: DeliveryZone;
  payment_method: PaymentMethod;
  payment_trx_id: string | null;
  payment_status: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  total: number;
  notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface StoreSettings {
  id: string;
  store_name: string;
  store_name_bn: string;
  tagline: string;
  tagline_bn: string;
  logo_url: string | null;
  hero_title: string;
  hero_title_bn: string;
  hero_subtitle: string;
  hero_subtitle_bn: string;
  hero_image_url: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  google_maps_url: string;
  dhaka_delivery_charge: number;
  outside_dhaka_delivery_charge: number;
  free_delivery_threshold: number;
  delivery_time_dhaka: string;
  delivery_time_outside: string;
  cod_enabled: boolean;
  bkash_number: string;
  nagad_number: string;
  payment_instructions: string;
  announcement_bar: string;
  is_announcement_active: boolean;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image_url: string;
  google_site_verification: string;
  updated_at: string;
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  name_bn: string;
  price: number;
  compare_at_price: number | null;
  unit: string;
  image_url: string;
  quantity: number;
  stock_quantity: number;
}

export interface CreateProductInput {
  category_id: string;
  name: string;
  name_bn: string;
  slug?: string;
  description: string;
  description_bn?: string | null;
  price: number;
  compare_at_price?: number | null;
  unit: string;
  stock_quantity: number;
  image_url: string;
  gallery_urls?: string[];
  badge?: string | null;
  care_guide?: string | null;
  origin?: string | null;
  variety?: string;
  highlights?: string[];
  specifications?: Record<string, string>;
  delivery_info?: string;
  guarantee_text?: string;
  faqs?: ProductFaq[];
  is_featured?: boolean;
  is_active?: boolean;
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface CreateOrderItemInput {
  product_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  shipping_address: string;
  district: string;
  delivery_zone: DeliveryZone;
  payment_method: PaymentMethod;
  payment_trx_id?: string | null;
  notes?: string | null;
  items: CreateOrderItemInput[];
}

export interface UpdateOrderInput {
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  admin_notes?: string | null;
}

export type UpdateStoreSettingsInput = Partial<
  Omit<StoreSettings, "id" | "updated_at">
>;

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalProducts: number;
  lowStockProducts: number;
  recentOrders: Order[];
}
