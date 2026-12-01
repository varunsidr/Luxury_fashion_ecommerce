"use client";


import { type AdminController } from "./useAdminController";
export default function Settings({ page, products, loading, productsError }: AdminController) { return <>
{/* Settings */}
        {page === "settings" && (
          <div className="p-8">
            <h1 className="text-[20px] font-light text-neutral-800 mb-2">Settings</h1>
            <p className="text-[11px] text-neutral-400 mb-6">Read-only store summary. Connection status reflects the latest protected catalog request.</p>
            <div className="bg-white border border-neutral-100 divide-y divide-neutral-100"><div className="p-5"><p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">Storefront</p><p className="mt-2 text-[13px] text-neutral-800">zeouf Luxury Fashion &amp; Lifestyle</p></div><div className="p-5"><p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">Catalog</p><p className="mt-2 text-[13px] text-neutral-800">{loading || productsError ? "Catalog unavailable or loading" : `${products.length} products across ${new Set(products.map((product) => product.category)).size} categories`}</p></div><div className="p-5"><p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">Database</p><p className="mt-2 text-[13px] text-emerald-700">{loading ? "Checking catalog connection..." : productsError ? "Catalog connection unavailable. Refresh the dashboard to retry." : "Protected catalog request succeeded."}</p></div></div>
          </div>
        )}
</>; }
