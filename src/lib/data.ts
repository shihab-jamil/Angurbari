import crypto from "node:crypto";
import {
  createAdminSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "./supabase/admin";
import { createServerSupabaseClient } from "./supabase/server";
import { demoStore } from "./demo-store";
import { generateOrderNumber, slugify } from "./format";
import type {
  Category,
  CreateOrderInput,
  CreateProductInput,
  DashboardStats,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
  UpdateOrderInput,
  UpdateProductInput,
  UpdateStoreSettingsInput,
} from "./types";

function normalizeProduct(raw: Product): Product {
  return {
    ...raw,
    variety: raw.variety ?? "",
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    specifications:
      raw.specifications && typeof raw.specifications === "object"
        ? raw.specifications
        : {},
    delivery_info: raw.delivery_info ?? "",
    guarantee_text: raw.guarantee_text ?? "",
    faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
  };
}

async function getReadClient() {
  if (!isSupabaseConfigured()) return null;
  if (isSupabaseAdminConfigured()) {
    return createAdminSupabaseClient();
  }
  return createServerSupabaseClient();
}

async function getWriteClient() {
  if (!isSupabaseConfigured()) return null;
  if (isSupabaseAdminConfigured()) {
    return createAdminSupabaseClient();
  }
  return createServerSupabaseClient();
}

export async function getCategories(
  includeInactive = false
): Promise<Category[]> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getCategories(includeInactive);

  let query = supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Supabase getCategories error:", error);
    return demoStore.getCategories(includeInactive);
  }
  return data as Category[];
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getCategoryBySlug(slug);

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Supabase getCategoryBySlug error:", error);
    return demoStore.getCategoryBySlug(slug);
  }
  return (data as Category | null) ?? null;
}

export async function getProducts(filters?: {
  categorySlug?: string;
  categoryId?: string;
  featured?: boolean;
  search?: string;
  includeInactive?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "newest";
}): Promise<Product[]> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getProducts(filters);

  let categoryId = filters?.categoryId;
  if (!categoryId && filters?.categorySlug) {
    const cat = await getCategoryBySlug(filters.categorySlug);
    if (!cat) return [];
    categoryId = cat.id;
  }

  let query = supabase
    .from("products")
    .select("*, category:categories(*)");

  if (!filters?.includeInactive) {
    query = query.eq("is_active", true);
  }
  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }
  if (filters?.featured) {
    query = query.eq("is_featured", true);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(
      `name.ilike.%${q}%,name_bn.ilike.%${q}%,description.ilike.%${q}%`
    );
  }

  switch (filters?.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "featured":
    default:
      query = query
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      break;
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Supabase getProducts error:", error);
    return demoStore.getProducts(filters);
  }
  return (data as Product[]).map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getProductBySlug(slug);

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Supabase getProductBySlug error:", error);
    return demoStore.getProductBySlug(slug);
  }
  return data ? normalizeProduct(data as Product) : null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getProductById(id);

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Supabase getProductById error:", error);
    return demoStore.getProductById(id);
  }
  return data ? normalizeProduct(data as Product) : null;
}

export async function createProduct(
  input: CreateProductInput
): Promise<Product> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.createProduct(input);

  const slug = input.slug ? slugify(input.slug) : slugify(input.name);
  const payload = {
    category_id: input.category_id,
    name: input.name.trim(),
    name_bn: input.name_bn.trim(),
    slug: slug || `product-${Date.now()}`,
    description: input.description ?? "",
    description_bn: input.description_bn ?? null,
    price: Math.max(0, Math.round(input.price)),
    compare_at_price:
      input.compare_at_price != null
        ? Math.max(0, Math.round(input.compare_at_price))
        : null,
    unit: input.unit || "1 kg",
    stock_quantity: Math.max(0, Math.floor(input.stock_quantity)),
    image_url: input.image_url || "/images/green-grapes.png",
    gallery_urls:
      input.gallery_urls && input.gallery_urls.length > 0
        ? input.gallery_urls
        : [input.image_url || "/images/green-grapes.png"],
    badge: input.badge ?? null,
    care_guide: input.care_guide ?? null,
    origin: input.origin ?? null,
    variety: input.variety?.trim() ?? "",
    highlights: Array.isArray(input.highlights)
      ? input.highlights.filter(Boolean)
      : [],
    specifications:
      input.specifications && typeof input.specifications === "object"
        ? input.specifications
        : {},
    delivery_info: input.delivery_info?.trim() ?? "",
    guarantee_text: input.guarantee_text?.trim() ?? "",
    faqs: Array.isArray(input.faqs) ? input.faqs : [],
    is_featured: Boolean(input.is_featured),
    is_active: input.is_active !== false,
  };

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("*, category:categories(*)")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create product");
  }
  return normalizeProduct(data as Product);
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput
): Promise<Product | null> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.updateProduct(id, input);

  const payload: Record<string, unknown> = { ...input };
  if (input.slug) payload.slug = slugify(input.slug);
  if (input.price !== undefined) payload.price = Math.max(0, Math.round(input.price));
  if (input.compare_at_price !== undefined) {
    payload.compare_at_price =
      input.compare_at_price != null
        ? Math.max(0, Math.round(input.compare_at_price))
        : null;
  }
  if (input.stock_quantity !== undefined) {
    payload.stock_quantity = Math.max(0, Math.floor(input.stock_quantity));
  }

  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", id)
    .select("*, category:categories(*)")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data ? normalizeProduct(data as Product) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.deleteProduct(id);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
  return true;
}

export async function getOrders(filters?: {
  status?: OrderStatus;
  search?: string;
}): Promise<Order[]> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getOrders(filters);

  let query = supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(
      `order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Supabase getOrders error:", error);
    return demoStore.getOrders(filters);
  }
  return data as Order[];
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getOrderById(id);

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Supabase getOrderById error:", error);
    return demoStore.getOrderById(id);
  }
  return (data as Order | null) ?? null;
}

export async function getOrderByNumber(
  orderNumber: string
): Promise<Order | null> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getOrderByNumber(orderNumber);

  const { data, error } = await supabase.rpc("get_order_by_number", {
    p_order_number: orderNumber.trim(),
  });

  if (error) {
    console.error("Supabase getOrderByNumber error:", error);
    return null;
  }
  return (data as Order | null) ?? null;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.createOrder(input);

  const settings = await getStoreSettings();
  const productIds = input.items.map((i) => i.product_id);

  const { data: productsData, error: prodErr } = await supabase
    .from("products")
    .select("*")
    .in("id", productIds);

  if (prodErr || !productsData) {
    throw new Error(prodErr?.message || "Failed to load products for order");
  }

  const productMap = new Map<string, Product>(
    (productsData as Product[]).map((p) => [p.id, p])
  );

  let subtotal = 0;
  const itemRows: Array<{
    product_id: string;
    product_name: string;
    product_name_bn: string | null;
    product_image: string | null;
    unit: string | null;
    unit_price: number;
    quantity: number;
    line_total: number;
  }> = [];

  for (const item of input.items) {
    const product = productMap.get(item.product_id);
    if (!product) {
      throw new Error(`Product not found: ${item.product_id}`);
    }
    const qty = Math.max(1, Math.floor(item.quantity));
    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    itemRows.push({
      product_id: product.id,
      product_name: product.name,
      product_name_bn: product.name_bn,
      product_image: product.image_url,
      unit: product.unit,
      unit_price: product.price,
      quantity: qty,
      line_total: lineTotal,
    });
  }

  const baseDelivery =
    input.delivery_zone === "dhaka"
      ? settings.dhaka_delivery_charge
      : settings.outside_dhaka_delivery_charge;
  const deliveryCharge =
    settings.free_delivery_threshold > 0 &&
    subtotal >= settings.free_delivery_threshold
      ? 0
      : baseDelivery;

  const paymentStatus: Order["payment_status"] =
    input.payment_method === "cod"
      ? "unpaid"
      : input.payment_trx_id?.trim()
        ? "pending_verification"
        : "unpaid";

  const orderNumber = generateOrderNumber();
  const orderId = crypto.randomUUID();
  const now = new Date().toISOString();

  const orderRow = {
    id: orderId,
    order_number: orderNumber,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    customer_email: input.customer_email?.trim() || null,
    shipping_address: input.shipping_address.trim(),
    district: input.district.trim() || "Dhaka",
    delivery_zone: input.delivery_zone,
    payment_method: input.payment_method,
    payment_trx_id: input.payment_trx_id?.trim() || null,
    payment_status: paymentStatus,
    status: "pending" as const,
    subtotal,
    delivery_charge: deliveryCharge,
    discount_amount: 0,
    total: subtotal + deliveryCharge,
    notes: input.notes?.trim() || null,
    admin_notes: null,
    created_at: now,
    updated_at: now,
  };

  const { error: orderErr } = await supabase
    .from("orders")
    .insert({
      id: orderRow.id,
      order_number: orderRow.order_number,
      customer_name: orderRow.customer_name,
      customer_phone: orderRow.customer_phone,
      customer_email: orderRow.customer_email,
      shipping_address: orderRow.shipping_address,
      district: orderRow.district,
      delivery_zone: orderRow.delivery_zone,
      payment_method: orderRow.payment_method,
      payment_trx_id: orderRow.payment_trx_id,
      payment_status: orderRow.payment_status,
      status: orderRow.status,
      subtotal: orderRow.subtotal,
      delivery_charge: orderRow.delivery_charge,
      discount_amount: orderRow.discount_amount,
      total: orderRow.total,
      notes: orderRow.notes,
    });

  if (orderErr) {
    throw new Error(orderErr.message || "Failed to create order");
  }

  const orderItemRows = itemRows.map((row) => ({
    id: crypto.randomUUID(),
    order_id: orderId,
    ...row,
  }));

  const { error: itemsErr } = await supabase
    .from("order_items")
    .insert(orderItemRows);

  if (itemsErr) {
    throw new Error(itemsErr.message);
  }

  // Best-effort stock decrement (works when service role or authenticated admin)
  for (const row of itemRows) {
    const product = productMap.get(row.product_id);
    if (product) {
      await supabase
        .from("products")
        .update({
          stock_quantity: Math.max(0, product.stock_quantity - row.quantity),
        })
        .eq("id", row.product_id);
    }
  }

  return {
    ...orderRow,
    items: orderItemRows,
  };
}

export async function updateOrder(
  id: string,
  input: UpdateOrderInput
): Promise<Order | null> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.updateOrder(id, input);

  const { data, error } = await supabase
    .from("orders")
    .update(input)
    .eq("id", id)
    .select("*, items:order_items(*)")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return (data as Order | null) ?? null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getStoreSettings();

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return demoStore.getStoreSettings();
  }
  return {
    ...demoStore.getStoreSettings(),
    ...(data as Partial<StoreSettings>),
    id: "default",
  };
}

export async function updateStoreSettings(
  input: UpdateStoreSettingsInput
): Promise<StoreSettings> {
  const supabase = await getWriteClient();
  if (!supabase) return demoStore.updateStoreSettings(input);

  const { data, error } = await supabase
    .from("store_settings")
    .upsert({ id: "default", ...input })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update store settings");
  }
  return {
    ...demoStore.getStoreSettings(),
    ...(data as Partial<StoreSettings>),
    id: "default",
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await getReadClient();
  if (!supabase) return demoStore.getDashboardStats();

  const [orders, products] = await Promise.all([
    getOrders(),
    getProducts({ includeInactive: true }),
  ]);

  const validOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  ).length;
  const lowStockProducts = products.filter(
    (p) => p.is_active && p.stock_quantity <= 10
  ).length;

  return {
    totalOrders: orders.length,
    pendingOrders,
    totalRevenue,
    totalProducts: products.length,
    lowStockProducts,
    recentOrders: orders.slice(0, 5),
  };
}
