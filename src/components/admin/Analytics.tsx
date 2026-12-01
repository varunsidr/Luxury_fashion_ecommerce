"use client";

import {
AlertTriangle,
ShoppingCart,
Star,
TrendingUp
} from "lucide-react";

import { type AdminController } from "./useAdminController";
export default function Analytics({ page, products, loading, productsError, reviewsLoading, reviewsError, orders, ordersLoading, ordersError, fetchReviews, totalStock, outOfStock, lowStock, activeOrders, analyticsRevenue, approvedReviews, orderStatusCounts, topProducts, fmt }: AdminController) { return <>
{/* Analytics */}
        {page === "analytics" && (
          <div className="p-8">
            <h1 className="text-[20px] font-light text-neutral-800 mb-2">Analytics</h1>
            <p className="text-[11px] text-neutral-400 mb-6">Loaded demo data. Order value and top units exclude cancelled orders; ratings include approved reviews only. No actual payments are collected.</p>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[{ label: "Active demo order value", value: ordersLoading || ordersError ? "\u2014" : fmt(analyticsRevenue) }, { label: "Active orders", value: ordersLoading || ordersError ? "\u2014" : activeOrders.length }, { label: "Average active order", value: ordersLoading || ordersError ? "\u2014" : fmt(activeOrders.length ? analyticsRevenue / activeOrders.length : 0) }, { label: "Units in stock", value: loading || productsError ? "\u2014" : totalStock }].map((metric) => <div key={metric.label} className="bg-white border border-neutral-100 p-5"><p className="text-[24px] font-light text-neutral-800">{metric.value}</p><p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-neutral-400">{metric.label}</p></div>)}
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <section className="bg-white border border-neutral-100 p-6">
                <div className="flex items-center justify-between mb-5"><div><h2 className="text-[13px] font-medium text-neutral-800">Order pipeline</h2><p className="mt-1 text-[11px] text-neutral-400">Current fulfillment status</p></div><ShoppingCart size={17} className="text-neutral-300" /></div>
                {ordersLoading || ordersError ? <p className="text-[12px] text-neutral-400">Order pipeline unavailable or loading.</p> : <div className="space-y-4">{orderStatusCounts.map((entry) => { const percentage = orders.length ? Math.round((entry.count / orders.length) * 100) : 0; return <div key={entry.status}><div className="flex justify-between text-[11px] text-neutral-500"><span className="capitalize">{entry.status}</span><span>{entry.count} · {percentage}%</span></div><div className="mt-2 h-2 bg-neutral-100"><div className="h-full bg-neutral-800 transition-all" style={{ width: `${percentage}%` }} /></div></div>; })}</div>}
              </section>
              <section className="bg-white border border-neutral-100 p-6">
                <div className="flex items-center justify-between mb-5"><div><h2 className="text-[13px] font-medium text-neutral-800">Inventory health</h2><p className="mt-1 text-[11px] text-neutral-400">Products needing attention</p></div><AlertTriangle size={17} className="text-amber-500" /></div>
                {loading || productsError ? <p className="text-[12px] text-neutral-400">Inventory unavailable or loading.</p> : <div className="space-y-3"><div className="flex justify-between border-b border-neutral-100 pb-3 text-[12px]"><span className="text-neutral-500">Healthy products</span><span className="text-emerald-700">{Math.max(products.length - lowStock - outOfStock, 0)}</span></div><div className="flex justify-between border-b border-neutral-100 pb-3 text-[12px]"><span className="text-neutral-500">Low stock</span><span className="text-amber-600">{lowStock}</span></div><div className="flex justify-between text-[12px]"><span className="text-neutral-500">Out of stock</span><span className="text-red-500">{outOfStock}</span></div></div>}
              </section>
              <section className="bg-white border border-neutral-100 p-6">
                <div className="flex items-center justify-between mb-5"><div><h2 className="text-[13px] font-medium text-neutral-800">Top products</h2><p className="mt-1 text-[11px] text-neutral-400">Units sold in loaded orders</p></div><TrendingUp size={17} className="text-neutral-300" /></div>
                {loading || productsError || ordersLoading || ordersError ? <p className="text-[12px] text-neutral-400">Sales data unavailable or loading.</p> : topProducts.length === 0 ? <p className="text-[12px] text-neutral-400">No product sales data yet.</p> : <div className="space-y-3">{topProducts.map((entry) => <div key={entry.product.id} className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-3 last:border-0 last:pb-0"><span className="truncate text-[12px] text-neutral-700">{entry.product.name}</span><span className="whitespace-nowrap text-[11px] text-neutral-400">{entry.units} units</span></div>)}</div>}
              </section>
              <section className="bg-white border border-neutral-100 p-6">
                <div className="flex items-center justify-between mb-5"><div><h2 className="text-[13px] font-medium text-neutral-800">Customer signal</h2><p className="mt-1 text-[11px] text-neutral-400">Review activity</p></div><Star size={17} className="text-amber-500" /></div>
                {reviewsError && <div role="alert" className="mb-3 text-sm text-red-800">{reviewsError} <button className="underline" onClick={() => void fetchReviews()}>Retry review data</button></div>}
                <p className="text-[30px] font-light text-neutral-800">{reviewsLoading || reviewsError ? "\u2014" : approvedReviews.length ? (approvedReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / approvedReviews.length).toFixed(1) : "0.0"}<span className="ml-2 text-[12px] text-neutral-400">/ 5 average</span></p><p className="mt-2 text-[11px] text-neutral-400">{reviewsLoading || reviewsError ? "Unavailable" : approvedReviews.length} approved reviews</p>
              </section>
            </div>
          </div>
        )}
</>; }
