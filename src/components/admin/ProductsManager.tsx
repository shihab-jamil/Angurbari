"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FileText,
  HelpCircle,
  ImagePlus,
  Link2,
  ListChecks,
  Loader2,
  Package,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import { formatBDT, slugify } from "@/lib/format";
import type {
  Category,
  CreateProductInput,
  Product,
  ProductFaq,
  UpdateProductInput,
} from "@/lib/types";

type DrawerTab = "basic" | "images" | "rich";

interface SpecRow {
  id: string;
  key: string;
  value: string;
}

interface ProductFormState {
  name: string;
  name_bn: string;
  slug: string;
  category_id: string;
  price: string;
  compare_at_price: string;
  unit: string;
  stock_quantity: string;
  description: string;
  description_bn: string;
  badge: string;
  variety: string;
  origin: string;
  care_guide: string;
  delivery_info: string;
  guarantee_text: string;
  highlights: string[];
  specifications: SpecRow[];
  faqs: ProductFaq[];
  is_featured: boolean;
  is_active: boolean;
  images: string[];
}

const QUICK_UNITS = ["১ কেজি", "৫০০ গ্রাম", "২ কেজি", "১টি চারা", "১ প্যাক"];

const INPUT_CLASS =
  "w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/60 caret-grape focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape focus:bg-surface transition";

function makeRowId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildEmptyForm(defaultCategoryId: string): ProductFormState {
  return {
    name: "",
    name_bn: "",
    slug: "",
    category_id: defaultCategoryId,
    price: "",
    compare_at_price: "",
    unit: "১ কেজি",
    stock_quantity: "20",
    description: "",
    description_bn: "",
    badge: "",
    variety: "",
    origin: "Rajshahi, Bangladesh",
    care_guide: "",
    delivery_info: "",
    guarantee_text: "",
    highlights: [],
    specifications: [],
    faqs: [],
    is_featured: false,
    is_active: true,
    images: [],
  };
}

function productToForm(product: Product): ProductFormState {
  const images: string[] = [];
  if (product.image_url) images.push(product.image_url);
  if (Array.isArray(product.gallery_urls)) {
    for (const url of product.gallery_urls) {
      if (url && !images.includes(url)) images.push(url);
    }
  }

  const specifications: SpecRow[] = product.specifications
    ? Object.entries(product.specifications).map(([key, value]) => ({
        id: makeRowId(),
        key,
        value: String(value ?? ""),
      }))
    : [];

  const highlights = Array.isArray(product.highlights)
    ? [...product.highlights]
    : [];

  const faqs = Array.isArray(product.faqs)
    ? product.faqs.map((item) => ({ q: item.q ?? "", a: item.a ?? "" }))
    : [];

  return {
    name: product.name,
    name_bn: product.name_bn,
    slug: product.slug,
    category_id: product.category_id,
    price: String(product.price),
    compare_at_price:
      product.compare_at_price !== null ? String(product.compare_at_price) : "",
    unit: product.unit,
    stock_quantity: String(product.stock_quantity),
    description: product.description,
    description_bn: product.description_bn ?? "",
    badge: product.badge ?? "",
    variety: product.variety ?? "",
    origin: product.origin ?? "",
    care_guide: product.care_guide ?? "",
    delivery_info: product.delivery_info ?? "",
    guarantee_text: product.guarantee_text ?? "",
    highlights,
    specifications,
    faqs,
    is_featured: product.is_featured,
    is_active: product.is_active,
    images,
  };
}

export function ProductsManager() {
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive" | "low_stock"
  >("all");

  // Drawer state
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("basic");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => buildEmptyForm(""));
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [newHighlight, setNewHighlight] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete modal state
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load products.");
      const data = (await res.json()) as {
        products: Product[];
        categories: Category[];
      };
      setProducts(data.products ?? []);
      setCategories(data.categories ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Auto-open Add modal if navigated with ?new=1
  const autoOpenedRef = useRef(false);
  useEffect(() => {
    if (
      !loading &&
      !autoOpenedRef.current &&
      searchParams.get("new") === "1"
    ) {
      autoOpenedRef.current = true;
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, searchParams]);

  // Close drawer on Escape
  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, saving, uploadingImage]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3500);
  }

  function openCreateModal() {
    setEditingProduct(null);
    setDrawerTab("basic");
    setSlugTouched(false);
    setForm(buildEmptyForm(categories[0]?.id ?? ""));
    setImageUrlInput("");
    setNewHighlight("");
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setDrawerTab("basic");
    setSlugTouched(true);
    setForm(productToForm(product));
    setImageUrlInput("");
    setNewHighlight("");
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving || uploadingImage) return;
    setModalOpen(false);
    setEditingProduct(null);
    setFormError(null);
  }

  function handleNameChange(value: string) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: !editingProduct && !slugTouched ? slugify(value) : prev.slug,
    }));
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    setFormError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
        uploadedUrls.push(data.url as string);
      }

      setForm((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          ...uploadedUrls.filter((u) => !prev.images.includes(u)),
        ],
      }));
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (form.images.includes(trimmed)) {
      setImageUrlInput("");
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput("");
  }

  function handleRemoveImage(url: string) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((item) => item !== url),
    }));
  }

  function handleSetCoverImage(url: string) {
    setForm((prev) => ({
      ...prev,
      images: [url, ...prev.images.filter((item) => item !== url)],
    }));
  }

  // Highlights helpers
  function handleAddHighlight() {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, trimmed],
    }));
    setNewHighlight("");
  }

  function handleUpdateHighlight(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, idx) =>
        idx === index ? value : item
      ),
    }));
  }

  function handleRemoveHighlight(index: number) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, idx) => idx !== index),
    }));
  }

  // Specifications helpers
  function handleAddSpec() {
    setForm((prev) => ({
      ...prev,
      specifications: [
        ...prev.specifications,
        { id: makeRowId(), key: "", value: "" },
      ],
    }));
  }

  function handleUpdateSpec(
    id: string,
    field: "key" | "value",
    newValue: string
  ) {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.map((row) =>
        row.id === id ? { ...row, [field]: newValue } : row
      ),
    }));
  }

  function handleRemoveSpec(id: string) {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((row) => row.id !== id),
    }));
  }

  // FAQs helpers
  function handleAddFaq() {
    setForm((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { q: "", a: "" }],
    }));
  }

  function handleUpdateFaq(index: number, field: "q" | "a", value: string) {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function handleRemoveFaq(index: number) {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, idx) => idx !== index),
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const price = Number(form.price);
    const compareAt =
      form.compare_at_price.trim() !== ""
        ? Number(form.compare_at_price)
        : null;
    const stock = Number(form.stock_quantity);

    if (!form.name.trim()) {
      setDrawerTab("basic");
      setFormError("Product name (English) is required.");
      return;
    }
    if (!form.category_id) {
      setDrawerTab("basic");
      setFormError("Please select a category.");
      return;
    }
    if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
      setDrawerTab("basic");
      setFormError("Please enter a valid price.");
      return;
    }
    if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt < 0)) {
      setDrawerTab("basic");
      setFormError("Compare-at price must be a valid positive number.");
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      setDrawerTab("basic");
      setFormError("Stock quantity must be 0 or greater.");
      return;
    }
    if (!form.description.trim()) {
      setDrawerTab("basic");
      setFormError("Product description (English) is required.");
      return;
    }

    const primaryImage = form.images[0] || "/images/product-red-globe.png";
    const galleryUrls = form.images.slice(1);

    const cleanHighlights = form.highlights
      .map((item) => item.trim())
      .filter(Boolean);

    const cleanSpecs: Record<string, string> = {};
    for (const row of form.specifications) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        cleanSpecs[k] = v;
      }
    }

    const cleanFaqs: ProductFaq[] = form.faqs
      .map((item) => ({ q: item.q.trim(), a: item.a.trim() }))
      .filter((item) => item.q && item.a);

    const payload: CreateProductInput = {
      category_id: form.category_id,
      name: form.name.trim(),
      name_bn: form.name_bn.trim() || form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim(),
      description_bn: form.description_bn.trim() || null,
      price,
      compare_at_price: compareAt,
      unit: form.unit.trim() || "১ কেজি",
      stock_quantity: Math.floor(stock),
      image_url: primaryImage,
      gallery_urls: galleryUrls,
      badge: form.badge.trim() || null,
      variety: form.variety.trim(),
      origin: form.origin.trim() || null,
      care_guide: form.care_guide.trim() || null,
      delivery_info: form.delivery_info.trim(),
      guarantee_text: form.guarantee_text.trim(),
      highlights: cleanHighlights,
      specifications: cleanSpecs,
      faqs: cleanFaqs,
      is_featured: form.is_featured,
      is_active: form.is_active,
    };

    setSaving(true);
    try {
      if (editingProduct) {
        const updatePayload: UpdateProductInput = payload;
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatePayload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to update product.");
        }
        const updated = data.product as Product;
        setProducts((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
        showToast(`Updated "${updated.name}"`);
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to create product.");
        }
        const created = data.product as Product;
        setProducts((prev) => [created, ...prev]);
        showToast(`Added "${created.name}" to catalog`);
      }
      setModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deletingProduct) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deletingProduct.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete product.");
      }
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      showToast(`Deleted "${deletingProduct.name}"`);
      setDeletingProduct(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete product."
      );
      setDeletingProduct(null);
    } finally {
      setDeleting(false);
    }
  }

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category_id !== categoryFilter) {
        return false;
      }
      if (statusFilter === "active" && !p.is_active) return false;
      if (statusFilter === "inactive" && p.is_active) return false;
      if (statusFilter === "low_stock" && p.stock_quantity > 5) return false;

      if (!q) return true;
      const catName =
        p.category?.name ?? categoryMap.get(p.category_id)?.name ?? "";
      return (
        p.name.toLowerCase().includes(q) ||
        p.name_bn.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.variety ?? "").toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, statusFilter, categoryMap]);

  const richItemsCount =
    form.highlights.length + form.specifications.length + form.faqs.length;

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          className="rounded-xl border border-leaf/25 bg-leaf-soft px-4 py-3 text-sm text-leaf flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-surface border border-border-warm rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by name, Bangla title, variety, slug…"
            className="w-full rounded-xl border border-border-warm bg-cream/40 pl-10 pr-4 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-border-warm bg-cream/40 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | "active" | "inactive" | "low_stock"
              )
            }
            aria-label="Filter by status"
            className="rounded-xl border border-border-warm bg-cream/40 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Hidden</option>
            <option value="low_stock">Low Stock (≤ 5)</option>
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark text-white text-sm font-medium px-4 py-2 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Product List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-grape" />
          <span className="text-sm">Loading catalog…</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-surface border border-border-warm rounded-2xl p-12 text-center">
          <Package className="h-10 w-10 text-ink-muted/40 mx-auto mb-3" />
          <p className="text-base font-semibold text-ink">No products found</p>
          <p className="text-sm text-ink-muted mt-1">
            {products.length === 0
              ? "Get started by adding your first grape variety or sapling."
              : "Try adjusting your search or filter criteria."}
          </p>
          {products.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark text-white text-sm font-medium px-4 py-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add First Product
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-surface border border-border-warm rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-warm bg-cream/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price &amp; Unit</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm text-sm">
                  {filteredProducts.map((product) => {
                    const category =
                      product.category ?? categoryMap.get(product.category_id);
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-cream/35 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-12 rounded-xl border border-border-warm bg-cream overflow-hidden shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-ink truncate max-w-[230px]">
                                  {product.name}
                                </p>
                                {product.is_featured && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-semibold shrink-0">
                                    <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                                    Featured
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-ink-muted font-bangla truncate max-w-[260px]">
                                {product.name_bn}
                                {product.variety ? ` · ${product.variety}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-lg bg-cream-dark px-2.5 py-1 text-xs font-medium text-ink">
                            {category?.name ?? "Uncategorized"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-semibold text-ink">
                              {formatBDT(product.price)}
                            </span>
                            {product.compare_at_price &&
                              product.compare_at_price > product.price && (
                                <span className="text-xs text-ink-muted line-through">
                                  {formatBDT(product.compare_at_price)}
                                </span>
                              )}
                          </div>
                          <p className="text-xs text-ink-muted font-bangla">
                            per {product.unit}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              product.stock_quantity === 0
                                ? "bg-red-100 text-red-700"
                                : product.stock_quantity <= 5
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-leaf-soft text-leaf"
                            }`}
                          >
                            {product.stock_quantity === 0
                              ? "Out of stock"
                              : `${product.stock_quantity} in stock`}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                              product.is_active
                                ? "bg-leaf-soft text-leaf border-leaf/20"
                                : "bg-cream-dark text-ink-muted border-border-warm"
                            }`}
                          >
                            {product.is_active ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-surface hover:bg-grape-soft hover:text-grape hover:border-grape/30 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProduct(product)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex items-center justify-center rounded-lg border border-border-warm bg-surface hover:bg-red-50 hover:text-red-700 hover:border-red-200 p-1.5 text-ink-muted transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredProducts.map((product) => {
              const category =
                product.category ?? categoryMap.get(product.category_id);
              return (
                <div
                  key={product.id}
                  className="bg-surface border border-border-warm rounded-2xl p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 rounded-xl border border-border-warm bg-cream overflow-hidden shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-ink-muted font-bangla truncate">
                        {product.name_bn}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-cream-dark px-2 py-0.5 text-[11px] font-medium text-ink">
                          {category?.name ?? "Uncategorized"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            product.is_active
                              ? "bg-leaf-soft text-leaf"
                              : "bg-cream-dark text-ink-muted"
                          }`}
                        >
                          {product.is_active ? "Active" : "Hidden"}
                        </span>
                        {product.is_featured && (
                          <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-semibold">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border-warm">
                    <div className="tabular-nums">
                      <span className="font-bold text-ink">
                        {formatBDT(product.price)}
                      </span>{" "}
                      <span className="text-xs text-ink-muted font-bangla">
                        / {product.unit}
                      </span>
                      <span className="ml-2 text-xs text-ink-muted">
                        · Stock: {product.stock_quantity}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="rounded-lg border border-border-warm px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-grape-soft hover:text-grape cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProduct(product)}
                        className="rounded-lg border border-border-warm p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add / Edit Product Drawer Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
              onClick={closeModal}
            />

            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              transition={{
                duration: prefersReduced ? 0 : 0.3,
                ease: EDITORIAL_EASE,
              }}
              className="relative z-10 w-full max-w-2xl bg-surface h-full shadow-2xl flex flex-col"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border-warm shrink-0">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-ink truncate">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="text-xs text-ink-muted truncate">
                    {editingProduct
                      ? `Updating ${editingProduct.name}`
                      : "Create a new grape variety, sapling, or care product"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-cream transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Inner Drawer Tabs */}
              <div
                role="tablist"
                aria-label="Product editor sections"
                className="px-6 py-2.5 border-b border-border-warm bg-cream/40 flex items-center gap-1.5 shrink-0 overflow-x-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === "basic"}
                  onClick={() => setDrawerTab("basic")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                    drawerTab === "basic"
                      ? "bg-grape text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink hover:bg-surface"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Basic Info
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === "images"}
                  onClick={() => setDrawerTab("images")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                    drawerTab === "images"
                      ? "bg-grape text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink hover:bg-surface"
                  }`}
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Images
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      drawerTab === "images"
                        ? "bg-white/20 text-white"
                        : "bg-cream-dark text-ink-muted"
                    }`}
                  >
                    {form.images.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === "rich"}
                  onClick={() => setDrawerTab("rich")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                    drawerTab === "rich"
                      ? "bg-grape text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink hover:bg-surface"
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  Rich Details &amp; FAQs
                  {richItemsCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        drawerTab === "rich"
                          ? "bg-white/20 text-white"
                          : "bg-cream-dark text-ink-muted"
                      }`}
                    >
                      {richItemsCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Form Body + Sticky Footer */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex-1 flex flex-col min-h-0"
              >
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2"
                    >
                      <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* TAB 1: BASIC INFO */}
                  {drawerTab === "basic" && (
                    <div className="space-y-5">
                      {/* Names */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Product Name (English) *
                          </label>
                          <input
                            type="text"
                            value={form.name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="e.g. Red Globe Sweet Grapes"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Product Name (Bangla) *
                          </label>
                          <input
                            type="text"
                            value={form.name_bn}
                            onChange={(e) =>
                              setForm({ ...form, name_bn: e.target.value })
                            }
                            placeholder="যেমন: রেড গ্লোব মিষ্টি আঙ্গুর"
                            className={`${INPUT_CLASS} font-bangla`}
                          />
                        </div>
                      </div>

                      {/* Slug & Category */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            URL Slug
                          </label>
                          <input
                            type="text"
                            value={form.slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setForm({ ...form, slug: e.target.value });
                            }}
                            placeholder="red-globe-sweet-grapes"
                            className={`${INPUT_CLASS} font-mono text-xs`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Category *
                          </label>
                          <select
                            value={form.category_id}
                            onChange={(e) =>
                              setForm({ ...form, category_id: e.target.value })
                            }
                            className={INPUT_CLASS}
                          >
                            <option value="" disabled>
                              Select category
                            </option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name} ({cat.name_bn})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Pricing, Stock & Unit */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Price (৳) *
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={form.price}
                            onChange={(e) =>
                              setForm({ ...form, price: e.target.value })
                            }
                            placeholder="450"
                            className={`${INPUT_CLASS} tabular-nums`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Compare Price (৳)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={form.compare_at_price}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                compare_at_price: e.target.value,
                              })
                            }
                            placeholder="520"
                            className={`${INPUT_CLASS} tabular-nums`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Stock *
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={form.stock_quantity}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                stock_quantity: e.target.value,
                              })
                            }
                            placeholder="25"
                            className={`${INPUT_CLASS} tabular-nums`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Unit *
                          </label>
                          <input
                            type="text"
                            value={form.unit}
                            onChange={(e) =>
                              setForm({ ...form, unit: e.target.value })
                            }
                            placeholder="১ কেজি"
                            className={`${INPUT_CLASS} font-bangla`}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 -mt-2">
                        <span className="text-[11px] text-ink-muted mr-1">
                          Quick unit:
                        </span>
                        {QUICK_UNITS.map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setForm({ ...form, unit: u })}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bangla border transition-colors cursor-pointer ${
                              form.unit === u
                                ? "bg-grape text-white border-grape"
                                : "bg-cream/60 text-ink-muted border-border-warm hover:border-grape/40"
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>

                      {/* Badge, Variety, Origin */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Badge
                          </label>
                          <input
                            type="text"
                            value={form.badge}
                            onChange={(e) =>
                              setForm({ ...form, badge: e.target.value })
                            }
                            placeholder="Best Seller, Organic"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Variety / Cultivar
                          </label>
                          <input
                            type="text"
                            value={form.variety}
                            onChange={(e) =>
                              setForm({ ...form, variety: e.target.value })
                            }
                            placeholder="e.g. Baikonur, Red Globe"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Origin
                          </label>
                          <input
                            type="text"
                            value={form.origin}
                            onChange={(e) =>
                              setForm({ ...form, origin: e.target.value })
                            }
                            placeholder="Rajshahi Vineyard"
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      {/* Visibility Toggles */}
                      <div className="rounded-xl border border-border-warm bg-cream/40 px-4 py-3 flex flex-wrap items-center gap-6">
                        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.is_active}
                            onChange={(e) =>
                              setForm({ ...form, is_active: e.target.checked })
                            }
                            className="h-4 w-4 rounded border-border-warm accent-grape cursor-pointer"
                          />
                          Active (Visible in store)
                        </label>

                        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.is_featured}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                is_featured: e.target.checked,
                              })
                            }
                            className="h-4 w-4 rounded border-border-warm accent-grape cursor-pointer"
                          />
                          Featured on homepage
                        </label>
                      </div>

                      {/* Descriptions */}
                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Description (English) *
                          </label>
                          <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) =>
                              setForm({ ...form, description: e.target.value })
                            }
                            placeholder="Describe taste, sweetness, harvest freshness, or sapling age…"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Description (Bangla — Optional)
                          </label>
                          <textarea
                            rows={3}
                            value={form.description_bn}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                description_bn: e.target.value,
                              })
                            }
                            placeholder="পণ্যের বাংলা বিবরণ…"
                            className={`${INPUT_CLASS} font-bangla`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: IMAGES */}
                  {drawerTab === "images" && (
                    <div className="space-y-5">
                      <div className="rounded-2xl border border-border-warm bg-cream/40 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-ink flex items-center gap-1.5">
                              <ImagePlus className="h-4 w-4 text-grape" />
                              Product Gallery
                            </p>
                            <p className="text-xs text-ink-muted mt-0.5">
                              Upload multiple photos or paste URLs. The first
                              photo is displayed as the main cover image.
                            </p>
                          </div>

                          <div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => handleFileUpload(e.target.files)}
                            />
                            <button
                              type="button"
                              disabled={uploadingImage}
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark text-white text-xs font-semibold px-3.5 py-2 shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                            >
                              {uploadingImage ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              {uploadingImage ? "Uploading…" : "Upload Photos"}
                            </button>
                          </div>
                        </div>

                        {/* Paste URL */}
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Link2 className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={imageUrlInput}
                              onChange={(e) => setImageUrlInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddImageUrl();
                                }
                              }}
                              placeholder="Paste image URL (e.g. /images/product-red-globe.png or https://...)"
                              className="w-full rounded-xl border border-border-warm bg-surface pl-8 pr-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddImageUrl}
                            className="rounded-xl border border-border-warm bg-surface hover:bg-cream px-3.5 py-2 text-xs font-semibold text-ink transition-colors cursor-pointer"
                          >
                            Add URL
                          </button>
                        </div>
                      </div>

                      {/* Gallery Grid */}
                      {form.images.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                          {form.images.map((url, idx) => (
                            <div
                              key={url}
                              className="group relative aspect-square rounded-2xl border border-border-warm bg-cream overflow-hidden shadow-2xs"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`Product ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              {idx === 0 ? (
                                <span className="absolute left-2 top-2 rounded-lg bg-grape text-white px-2 py-0.5 text-[10px] font-semibold shadow-xs">
                                  Cover Image
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleSetCoverImage(url)}
                                  className="absolute left-2 bottom-2 rounded-lg bg-ink/80 hover:bg-grape text-white px-2 py-1 text-[11px] font-medium opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                                >
                                  Set as Cover
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(url)}
                                aria-label="Remove image"
                                className="absolute right-2 top-2 h-7 w-7 rounded-full bg-ink/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-border-warm bg-cream/30 p-10 text-center">
                          <ImagePlus className="h-8 w-8 text-ink-muted/40 mx-auto mb-2" />
                          <p className="text-sm font-medium text-ink">
                            No images uploaded yet
                          </p>
                          <p className="text-xs text-ink-muted mt-1">
                            Upload photos from your computer or paste an image
                            URL above.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: RICH DETAILS & FAQS */}
                  {drawerTab === "rich" && (
                    <div className="space-y-6">
                      {/* Care, Delivery & Guarantee */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5">
                            Care / Storage Guide
                          </label>
                          <textarea
                            rows={2}
                            value={form.care_guide}
                            onChange={(e) =>
                              setForm({ ...form, care_guide: e.target.value })
                            }
                            placeholder="Planting sunlight instructions, watering tips, or refrigeration advice…"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-1.5">
                              <Truck className="h-3.5 w-3.5 text-leaf" />
                              Delivery Info
                            </label>
                            <textarea
                              rows={2}
                              value={form.delivery_info}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  delivery_info: e.target.value,
                                })
                              }
                              placeholder="e.g. Ventilated crush-proof carton; 24–48h in Dhaka."
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div>
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-1.5">
                              <ShieldCheck className="h-3.5 w-3.5 text-grape" />
                              Quality Guarantee Text
                            </label>
                            <textarea
                              rows={2}
                              value={form.guarantee_text}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  guarantee_text: e.target.value,
                                })
                              }
                              placeholder="e.g. 100% live arrival guarantee or free replacement."
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Highlights (Bullet Points) */}
                      <div className="rounded-2xl border border-border-warm bg-cream/35 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <ListChecks className="h-4 w-4 text-grape" />
                            <h3 className="text-xs font-semibold text-ink">
                              Key Highlights (Bullet Points)
                            </h3>
                          </div>
                          <span className="text-[11px] text-ink-muted tabular-nums">
                            {form.highlights.length} items
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newHighlight}
                            onChange={(e) => setNewHighlight(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddHighlight();
                              }
                            }}
                            placeholder="Add a key benefit (e.g. Naturally sweet 18–20° Brix, zero carbide)"
                            className="flex-1 rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                          />
                          <button
                            type="button"
                            onClick={handleAddHighlight}
                            className="inline-flex items-center gap-1 rounded-xl bg-grape-soft hover:bg-grape hover:text-white text-grape px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </button>
                        </div>

                        {form.highlights.length > 0 && (
                          <div className="space-y-2">
                            {form.highlights.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-leaf shrink-0" />
                                <input
                                  type="text"
                                  value={item}
                                  onChange={(e) =>
                                    handleUpdateHighlight(idx, e.target.value)
                                  }
                                  className="flex-1 rounded-lg border border-border-warm bg-surface px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveHighlight(idx)}
                                  aria-label="Remove highlight"
                                  className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Specifications (Key-Value Rows) */}
                      <div className="rounded-2xl border border-border-warm bg-cream/35 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <SlidersHorizontal className="h-4 w-4 text-leaf" />
                            <h3 className="text-xs font-semibold text-ink">
                              Specifications (Key – Value)
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={handleAddSpec}
                            className="inline-flex items-center gap-1 rounded-xl bg-surface border border-border-warm hover:border-grape/40 hover:text-grape px-2.5 py-1 text-xs font-semibold text-ink transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Row
                          </button>
                        </div>

                        {form.specifications.length > 0 ? (
                          <div className="space-y-2">
                            {form.specifications.map((row) => (
                              <div
                                key={row.id}
                                className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center"
                              >
                                <input
                                  type="text"
                                  value={row.key}
                                  onChange={(e) =>
                                    handleUpdateSpec(
                                      row.id,
                                      "key",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Label (e.g. Brix Sweetness)"
                                  className="rounded-lg border border-border-warm bg-surface px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                                />
                                <input
                                  type="text"
                                  value={row.value}
                                  onChange={(e) =>
                                    handleUpdateSpec(
                                      row.id,
                                      "value",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Value (e.g. 18–20° Brix)"
                                  className="rounded-lg border border-border-warm bg-surface px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSpec(row.id)}
                                  aria-label="Remove specification"
                                  className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-ink-muted">
                            No specifications added. Click &ldquo;Add Row&rdquo;
                            to define attributes like Sweetness, Harvest Season,
                            or Sapling Age.
                          </p>
                        )}
                      </div>

                      {/* FAQs (Question-Answer Pairs) */}
                      <div className="rounded-2xl border border-border-warm bg-cream/35 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <HelpCircle className="h-4 w-4 text-grape" />
                            <h3 className="text-xs font-semibold text-ink">
                              Product FAQs
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={handleAddFaq}
                            className="inline-flex items-center gap-1 rounded-xl bg-surface border border-border-warm hover:border-grape/40 hover:text-grape px-2.5 py-1 text-xs font-semibold text-ink transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add FAQ
                          </button>
                        </div>

                        {form.faqs.length > 0 ? (
                          <div className="space-y-3">
                            {form.faqs.map((faq, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl border border-border-warm bg-surface p-3 space-y-2"
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={faq.q}
                                    onChange={(e) =>
                                      handleUpdateFaq(idx, "q", e.target.value)
                                    }
                                    placeholder="Question (e.g. Can this sapling grow in a rooftop drum?)"
                                    className="flex-1 rounded-lg border border-border-warm bg-cream/40 px-3 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFaq(idx)}
                                    aria-label="Remove FAQ"
                                    className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  value={faq.a}
                                  onChange={(e) =>
                                    handleUpdateFaq(idx, "a", e.target.value)
                                  }
                                  placeholder="Answer…"
                                  className="w-full rounded-lg border border-border-warm bg-cream/40 px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-grape/20"
                                />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-ink-muted">
                            No FAQs added yet. Add common buyer questions to
                            boost confidence on the product page.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Drawer Footer */}
                <div className="px-6 py-4 border-t border-border-warm bg-surface flex items-center justify-between gap-3 shrink-0">
                  <div className="text-xs text-ink-muted hidden sm:block">
                    {drawerTab === "basic"
                      ? "Step 1 of 3 · Core catalog info"
                      : drawerTab === "images"
                        ? "Step 2 of 3 · Product photography"
                        : "Step 3 of 3 · Highlights, specs & FAQs"}
                  </div>
                  <div className="flex items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="rounded-xl border border-border-warm bg-surface hover:bg-cream px-4 py-2 text-sm font-medium text-ink transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving || uploadingImage}
                      className="inline-flex items-center gap-2 rounded-xl bg-grape hover:bg-grape-dark disabled:opacity-60 text-white text-sm font-semibold px-5 py-2 shadow-xs transition-colors cursor-pointer"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving…
                        </>
                      ) : editingProduct ? (
                        "Update Product"
                      ) : (
                        "Create Product"
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
            onClick={() => !deleting && setDeletingProduct(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-surface border border-border-warm shadow-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-ink">Delete Product?</h3>
              <p className="text-sm text-ink-muted mt-1">
                Are you sure you want to permanently remove{" "}
                <span className="font-semibold text-ink">
                  {deletingProduct.name}
                </span>
                ? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingProduct(null)}
                className="rounded-xl border border-border-warm bg-surface hover:bg-cream px-4 py-2 text-sm font-medium text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 cursor-pointer"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
