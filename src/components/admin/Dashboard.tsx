"use client";
import type { Page } from "./useAdminController";

import {
AlertTriangle,
ArrowUpRight,Clock3,
Layers,
MessageSquare,
Package,
Plus,
ShoppingCart,
TrendingUp
} from "lucide-react";

import { type AdminController } from "./useAdminController";
export default function Dashboard({ page, setPage, products, loading, productsError, stockLoading, orders, ordersLoading, ordersError, setOrderStatusFilter, fetchProducts, fetchOrders, openAdd, totalStock, outOfStock, lowStock, analyticsRevenue, fmt, formatDate }: AdminController) { return <>
{/* Dashboard */}
        {page === "dashboard" && (
          <div className="mx-auto max-w-[1440px] p-6 sm:p-8 xl:p-10">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-neutral-200 pb-7">
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-neutral-400">zeouf · Store overview</p>
                <h1 className="font-playfair text-[32px] font-normal text-neutral-900">Good day.</h1>
                <p className="mt-2 text-[13px] text-neutral-500">Here&apos;s what&apos;s happening with your store.</p>
              </div>
              <div className="flex flex-wrap gap-3"><button disabled={loading || ordersLoading} onClick={() => { void fetchProducts(); void fetchOrders(); }} className="border border-neutral-300 px-4 py-3 text-xs disabled:opacity-50">Refresh dashboard</button><button onClick={openAdd} className="inline-flex items-center gap-2 bg-neutral-900 px-5 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-neutral-700"><Plus size={14} /> Add a product</button></div>
            </div>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">Inventory snapshot</h2><button onClick={() => setPage("analytics")} className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900">View analytics <ArrowUpRight size={13} /></button></div>
            <div className="mb-9 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
              {[
                { label: "Total Products", value: products.length, icon: <Package size={18} strokeWidth={1.5} />, color: "text-neutral-700" },
                { label: "Total Stock", value: totalStock, icon: <TrendingUp size={18} strokeWidth={1.5} />, color: "text-emerald-600" },
                { label: "Out of Stock", value: outOfStock, icon: <AlertTriangle size={18} strokeWidth={1.5} />, color: "text-red-400" },
                { label: "Low Stock", value: lowStock, icon: <AlertTriangle size={18} strokeWidth={1.5} />, color: "text-amber-500" },
              ].map((s) => (
                <div key={s.label} className="border border-neutral-200 bg-white p-5 sm:p-6">
                  <div className="mb-7 flex items-center justify-between"><p className="text-[10px] tracking-[0.16em] text-neutral-500 uppercase">{s.label}</p><span className={s.color}>{s.icon}</span></div>
                  <p className="font-playfair text-[34px] font-light leading-none text-neutral-900">{loading || stockLoading || productsError ? "—" : s.value}</p>
                </div>
              ))}
            </div>
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              <button onClick={() => { setOrderStatusFilter("pending"); setPage("orders"); }} className="border border-neutral-200 bg-white p-5 text-left"><span className="block text-xs text-neutral-500">Pending orders · Open queue</span><span className="mt-2 block text-2xl">{ordersLoading || ordersError ? "—" : orders.filter(order => order.status === "pending").length}</span></button>
              <div className="border border-neutral-200 bg-white p-5"><p className="text-xs text-neutral-500">Active demo order value</p><p className="mt-2 text-2xl">{ordersLoading || ordersError ? "—" : fmt(analyticsRevenue)}</p><p className="mt-2 text-xs text-neutral-500">Excludes cancelled orders. No actual payments collected.</p></div>
            </div>
            <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
              <section className="border border-neutral-200 bg-white">
                <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6"><div><h2 className="text-[13px] font-medium text-neutral-900">Recent orders</h2><p className="mt-1 text-[11px] text-neutral-500">Latest activity from your customers</p></div><button onClick={() => setPage("orders")} className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900">All orders <ArrowUpRight size={13} /></button></div>
                {ordersError ? <p className="p-6 text-sm text-red-700">Orders unavailable. Use Retry loading data above.</p> : ordersLoading ? <div className="space-y-3 p-6">{[1,2,3].map((i) => <div key={i} className="h-10 animate-pulse bg-neutral-100" />)}</div> : orders.length === 0 ? <div className="px-6 py-10 text-center"><ShoppingCart size={20} className="mx-auto mb-3 text-neutral-300" /><p className="text-[13px] text-neutral-700">No orders yet</p><p className="mt-1 text-[11px] text-neutral-500">New orders will appear here.</p></div> : <div className="divide-y divide-neutral-100">{[...orders].sort((a,b) => new Date(b.placed_at ?? b.created_at ?? 0).getTime() - new Date(a.placed_at ?? a.created_at ?? 0).getTime()).slice(0,5).map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center bg-neutral-50 text-neutral-500"><ShoppingCart size={15} /></span><div><p className="text-[12px] font-medium text-neutral-800">Order {String(order.id).slice(0,8)}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-neutral-400"><Clock3 size={11} />{order.placed_at ? formatDate(order.placed_at) : "Date unavailable"}</p></div></div><div className="flex items-center gap-4"><span className="text-[12px] text-neutral-700">{fmt(Number(order.total) || 0)}</span><span className="border border-neutral-200 px-2 py-1 text-[9px] uppercase tracking-wide text-neutral-500">{order.status ?? "New"}</span></div></div>)}</div>}
              </section>
              <section className="border border-neutral-200 bg-white p-5 sm:p-6">
                <h2 className="text-[13px] font-medium text-neutral-900">Quick access</h2><p className="mt-1 text-[11px] text-neutral-500">Go straight to a task</p>
                <div className="mt-5 divide-y divide-neutral-100">{[{ label: "Manage products", detail: productsError || loading ? "Catalog unavailable or loading" : `${products.length} items in your catalog`, page: "products" as Page, icon: <Package size={16} /> }, { label: "Review inventory", detail: productsError || loading ? "Inventory unavailable or loading" : `${lowStock + outOfStock} items need attention`, page: "stock" as Page, icon: <Layers size={16} /> }, { label: "Read customer reviews", detail: "Read submitted feedback", page: "reviews" as Page, icon: <MessageSquare size={16} /> }].map((item) => <button key={item.page} onClick={() => setPage(item.page)} className="group flex w-full items-center gap-3 py-4 text-left"><span className="text-neutral-400 transition group-hover:text-neutral-900">{item.icon}</span><span className="flex-1"><span className="block text-[12px] text-neutral-800">{item.label}</span><span className="mt-1 block text-[10px] text-neutral-400">{item.detail}</span></span><ArrowUpRight size={14} className="text-neutral-300 transition group-hover:text-neutral-900" /></button>)}</div>
                {!loading && !productsError && (outOfStock > 0 || lowStock > 0) && <button onClick={() => setPage("stock")} className="mt-3 flex w-full items-start gap-2 border border-amber-200 bg-amber-50 p-3 text-left"><AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-700" /><span className="text-[11px] leading-5 text-amber-900">{outOfStock + lowStock} products may need restocking. Review inventory.</span></button>}
              </section>
            </div>
          </div>
        )}
</>; }
