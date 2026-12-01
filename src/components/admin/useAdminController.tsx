"use client";

import { readAdminData } from "@/lib/adminRead";
import {
BarChart,
Layers,
LayoutDashboard,
MessageSquare,
Package,
Settings,ShoppingCart,
User
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect,useRef,useState } from "react";

export const ALL_CATEGORIES = [
  "Women's Dress", "Women's Blouse & Shirt", "Women's Jacket", "Women's Skirt", "Women's Trousers",
  "Men's Suit", "Men's Shirt", "Men's Trousers", "Men's Jacket",
  "Shoes", "Bags", "Accessories", "Perfume", "Makeup",
];

export const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "36", "37", "38", "39", "40", "41", "42", "43", "44"];

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image_url: string;
  images: string[];
  description: string;
  sizes: string[];
  created_at: string;
  product_size_stock?: SizeStock[];
}

export interface SizeStock {
  id: string;
  product_id: string;
  size: string;
  stock: number;
}

export interface Review {
  id: string;
  product_id: string;
  name: string | null;
  rating: number;
  comment: string;
  created_at: string;
  admin_reply: string | null;
  replied_at: string | null;
  approved?: boolean;
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  updated_at: string | null;
}

export interface OrderItem {
  id: string;
  product_id: string | null;
  quantity: number;
  unit_price: number;
  size?: string | null;
  color?: string | null;
  products: { name: string; image_url: string | null } | null;
}

export interface Order {
  id: string;
  user_id: string | null;
  total: number;
  status: string;
  placed_at: string | null;
  created_at?: string | null;
  order_items?: OrderItem[];
  payment_method?: string | null;
  shipping_address?: Record<string, string> | null;
}

const emptyForm = {
  name: "", category: ALL_CATEGORIES[0], price: "", stock: "",
  description: "", sizes: [] as string[], image_url: "", images: [] as string[],
};

export type Page = "dashboard" | "products" | "stock" | "reviews" | "orders" | "users" | "analytics" | "settings";

export function useAdminController(initialPage?: Page) {

  const router = useRouter();
  const [page, setPage] = useState<Page>(initialPage ?? "dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [restockStatus, setRestockStatus] = useState("");
  const [restockProcessing, setRestockProcessing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [imageInput, setImageInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stock
  const [sizeStocks, setSizeStocks] = useState<SizeStock[]>([]);
  const [stockLoading, setStockLoading] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");

  // Users (profiles)
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("admin_auth") !== "1") router.replace("/admin");
  }, [router]);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  useEffect(() => {
    if (page === "reviews") fetchReviews();
    if (page === "stock") fetchProducts();
    if (page === "users") fetchProfiles();
    if (page === "orders") fetchOrders();
    if (page === "analytics") {
      fetchOrders();
      fetchReviews();
    }
  }, [page]);

  const readGeneration = useRef({ products: 0, reviews: 0, users: 0, orders: 0 });

  async function fetchProducts() {
    const generation = ++readGeneration.current.products;
    setLoading(true);
    setStockLoading(true);
    setProductsError("");
    try {
      const result = await readAdminData("/api/admin/products");
      if (generation !== readGeneration.current.products) return;
      if (!Array.isArray(result.products)) throw new Error("Invalid products response. Please retry.");
      const rows = result.products as Product[];
      setProducts(rows);
      setSizeStocks(rows.flatMap(product => product.product_size_stock ?? []));
    } catch (error) {
      if (generation !== readGeneration.current.products) return;
      setProducts([]); setSizeStocks([]);
      setProductsError(error instanceof Error ? error.message : "Could not load the catalog.");
    } finally { if (generation === readGeneration.current.products) { setLoading(false); setStockLoading(false); } }
  }

  async function fetchReviews() {
    const generation = ++readGeneration.current.reviews;
    setReviewsLoading(true);
    setReviewsError("");
    try {
      const result = await readAdminData("/api/admin/reviews?status=all");
      if (generation !== readGeneration.current.reviews) return;
      if (!Array.isArray(result.reviews)) throw new Error("Invalid reviews response. Please retry.");
      setReviews(result.reviews as Review[]);
    } catch (error) {
      if (generation !== readGeneration.current.reviews) return;
      setReviews([]);
      setReviewsError(error instanceof Error ? error.message : "Could not load reviews.");
    } finally {
      if (generation === readGeneration.current.reviews) setReviewsLoading(false);
    }
  }

  async function fetchProfiles() {
    const generation = ++readGeneration.current.users;
    setProfilesLoading(true);
    setProfilesError("");
    try {
      const result = await readAdminData("/api/admin/users");
      if (generation !== readGeneration.current.users) return;
      if (!Array.isArray(result.users)) throw new Error("Invalid users response. Please retry.");
      setProfiles(result.users as Profile[]);
    } catch (error) { if (generation !== readGeneration.current.users) return; setProfiles([]); setSelectedProfile(null); setProfilesError(error instanceof Error ? error.message : "Could not load users."); }
    finally { if (generation === readGeneration.current.users) setProfilesLoading(false); }
  }

  async function fetchOrders() {
    const generation = ++readGeneration.current.orders;
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const result = await readAdminData("/api/admin/orders");
      if (generation !== readGeneration.current.orders) return;
      if (!Array.isArray(result.orders)) throw new Error("Invalid orders response. Please retry.");
      setOrders(result.orders as Order[]);
    } catch { if (generation !== readGeneration.current.orders) return; setOrders([]); setSelectedOrder(null); setOrdersError("Could not load orders. Please retry."); }
    finally { if (generation === readGeneration.current.orders) setOrdersLoading(false); }
  }

  async function updateOrderStatus(orderId: string, status: string) {
    setUpdatingOrder(orderId); setOrdersError("");
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to update order status");
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, ...result.order } : o));
      if (selectedOrder && selectedOrder.id === orderId) setSelectedOrder((s) => s ? { ...s, ...result.order } : s);
      if (status === "cancelled") void fetchProducts();
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : "Could not update order status.");
    } finally { setUpdatingOrder(null); }
  }

  async function logout() {
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      try { localStorage.removeItem("admin_auth"); } catch { /* Cookie has already been cleared. */ }
      router.replace("/admin");
      router.refresh();
    } catch {
      setLogoutError("Could not sign out. Please try again.");
      setLoggingOut(false);
    }
  }

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = orderStatusFilter === "all" || order.status === orderStatusFilter;
    const query = orderSearch.trim().toLowerCase();
    const matchesSearch = !query || String(order.id).toLowerCase().includes(query) || String(order.user_id ?? "").toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  function openAdd() {
    setMutationError("");
    setPage("products");
    setForm(emptyForm);
    setImageInput("");
    setEditId(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setMutationError("");
    setForm({
      name: p.name, category: p.category, price: String(p.price),
      stock: String(p.stock ?? 0), description: p.description ?? "",
      sizes: p.sizes ?? [], image_url: p.image_url ?? "", images: p.images ?? [],
    });
    setImageInput("");
    setEditId(p.id);
    setShowForm(true);
  }

  function closeForm() { setShowForm(false); setEditId(null); }

  function toggleSize(size: string) {
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(size) ? f.sizes.filter((s) => s !== size) : [...f.sizes, size],
    }));
  }

  function addImageUrl() {
    if (form.images.length >= 12) { setMutationError("A product can have at most 12 images."); return; }
    const url = imageInput.trim();
    if (!url) return;
    setForm((f) => ({ ...f, image_url: f.image_url || url, images: [...f.images, url] }));
    setImageInput("");
  }

  function removeImage(idx: number) {
    setForm((f) => {
      const imgs = f.images.filter((_, i) => i !== idx);
      return { ...f, images: imgs, image_url: imgs[0] ?? "" };
    });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.images.length >= 12) { setMutationError("A product can have at most 12 images."); return; }
    setUploading(true);
    setMutationError("");
    try {
      const body = new FormData(); body.append("image", file);
      const response = await fetch("/api/admin/products/upload", { method: "POST", body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Could not upload image.");
      setForm(f => ({ ...f, image_url: f.image_url || result.url, images: [...f.images, result.url] }));
    } catch (error) { setMutationError(error instanceof Error ? error.message : "Image upload failed."); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
  }

  async function saveProduct() {
    if (!form.name || !form.price) return;
    setSaving(true);
    setMutationError("");
    const payload = {
      name: form.name, category: form.category,
      price: Number(form.price), stock: form.sizes.length ? 0 : Number(form.stock || 0),
      description: form.description, sizes: form.sizes,
      image_url: form.image_url, images: form.images,
    };
    try {
      const response = await fetch(editId ? `/api/admin/products/${editId}` : "/api/admin/products", {
        method: editId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Could not save product.");
      closeForm(); await fetchProducts();
    } catch (error) { setMutationError(error instanceof Error ? error.message : "Could not save product."); }
    finally { setSaving(false); }
  }

  async function deleteProduct(id: string) {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setMutationError("");
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Could not delete product.");
      await fetchProducts();
    } catch (error) { setMutationError(error instanceof Error ? error.message : "Could not delete product."); }
  }

  async function updateSizeStock(productId: string, size: string | null, stock: number) {
    if (!Number.isInteger(stock) || stock < 0 || stock > 2147483647) { setMutationError("Stock must be a nonnegative whole number."); return; }
    setMutationError("");
    try {
    const existing = sizeStocks.find((s) => s.product_id === productId && s.size === size);
    const response = await fetch("/api/admin/stock", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, size, stock }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not update stock.");
    if (size && existing) setSizeStocks((prev) => prev.map((s) => s.id === existing.id ? { ...s, stock } : s));
    else if (size) setSizeStocks((prev) => [...prev, { id: `${productId}-${size}`, product_id: productId, size, stock }]);
    setProducts((previous) => previous.map((product) => product.id === productId ? { ...product, stock: result.stock } : product));
    if (stock > 0) await notifyRestockRequests(productId);
    } catch (error) { setMutationError(error instanceof Error ? error.message : "Could not update stock."); }
  }

  async function notifyRestockRequests(productId?: string) {
    setRestockProcessing(true);
    setRestockStatus("");
    try {
    const response = await fetch("/api/admin/restock-alerts/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productId ?? null }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not process restock alerts.");
    setRestockStatus(result.configured
      ? `${result.sent} alerts accepted by the email provider. ${result.failed ?? 0} attempts failed; requests remain saved for retry or review. Process due alerts again to drain any remaining batch.`
      : "Requests are saved. Enable email delivery before processing alerts.");
    } catch (error) {
      setRestockStatus(error instanceof Error ? error.message : "Alerts remain queued. Try processing them again.");
    } finally { setRestockProcessing(false); }
  }

  function getSizeStock(productId: string, size: string) {
    return sizeStocks.find((s) => s.product_id === productId && s.size === size)?.stock ?? 0;
  }

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const totalStock = products.reduce((total, product) => {
    const productSizes = (product.sizes ?? []).map((size) => getSizeStock(product.id, size));
    return total + (productSizes.length > 0 ? productSizes.reduce((sum, stock) => sum + stock, 0) : product.stock ?? 0);
  }, 0);
  const outOfStock = products.filter((p) =>
    (p.sizes ?? []).length > 0
      ? (p.sizes ?? []).every((size) => getSizeStock(p.id, size) === 0)
      : (p.stock ?? 0) === 0
  ).length;
  const lowStock = products.filter((p) =>
    !(p.sizes ?? []).length ? (p.stock ?? 0) > 0 && (p.stock ?? 0) < 5 : (p.sizes ?? []).some((size) => {
      const s = getSizeStock(p.id, size);
      return s > 0 && s < 5;
    })
  ).length;

  const activeOrders = orders.filter(order => order.status !== "cancelled");
  const analyticsRevenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const approvedReviews = reviews.filter(review => review.approved === true);
  const orderStatusCounts = ["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }));
  const topProducts = products
    .map((product) => ({
      product,
      units: activeOrders.flatMap((order) => order.order_items ?? []).filter((item) => item.product_id === product.id).reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    }))
    .filter((entry) => entry.units > 0)
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { id: "products", label: "Products", icon: <Package size={16} strokeWidth={1.5} /> },
    { id: "stock", label: "Stock Management", icon: <Layers size={16} strokeWidth={1.5} /> },
    { id: "orders", label: "Orders", icon: <ShoppingCart size={16} strokeWidth={1.5} /> },
    { id: "users", label: "Users", icon: <User size={16} strokeWidth={1.5} /> },
    { id: "analytics", label: "Analytics", icon: <BarChart size={16} strokeWidth={1.5} /> },
    { id: "reviews", label: "Reviews", icon: <MessageSquare size={16} strokeWidth={1.5} /> },
    { id: "settings", label: "Settings", icon: <Settings size={16} strokeWidth={1.5} /> },
  ];

 return { page, setPage, products, loading, productsError, mutationError, restockStatus, restockProcessing, uploading, form, setForm, editId, showForm, setShowForm, saving, loggingOut, logoutError, search, setSearch, filterCat, setFilterCat, imageInput, setImageInput, fileInputRef, stockLoading, reviewsLoading, reviewsError, profiles, profilesLoading, profilesError, selectedProfile, setSelectedProfile, orders, ordersLoading, ordersError, updatingOrder, selectedOrder, setSelectedOrder, orderSearch, setOrderSearch, orderStatusFilter, setOrderStatusFilter, fetchProducts, fetchReviews, fetchProfiles, fetchOrders, updateOrderStatus, logout, filteredOrders, openAdd, openEdit, closeForm, toggleSize, addImageUrl, removeImage, handleUpload, saveProduct, deleteProduct, updateSizeStock, notifyRestockRequests, getSizeStock, filtered, totalStock, outOfStock, lowStock, activeOrders, analyticsRevenue, approvedReviews, orderStatusCounts, topProducts, fmt, formatDate, navItems };
}
export type AdminController = ReturnType<typeof useAdminController>;
