"use client";

import CatalogImage from "@/components/CatalogImage";
import {
ChevronDown,
Edit2,
Plus,
Search,
Trash2
} from "lucide-react";

import { ALL_CATEGORIES,type AdminController } from "./useAdminController";
export default function Products({ page, products, loading, productsError, showForm, search, setSearch, filterCat, setFilterCat, openAdd, openEdit, deleteProduct, filtered, fmt }: AdminController) { return <>
{/* Products (reuse dashboard product UI) */}
        {page === "products" && !showForm && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-[20px] font-light text-neutral-800">Products</h1>
                <p className="text-[11px] text-neutral-400 mt-0.5">{products.length} items</p>
              </div>
              <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-black transition-colors">
                <Plus size={14} strokeWidth={2} />
                Add Product
              </button>
            </div>
            <div className="flex gap-3 mb-6">
              <div className="relative flex-1 max-w-xs">
                <Search size={14} className="absolute left-3 top-3 text-neutral-300" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
                  className="w-full border border-neutral-100 pl-9 pr-4 py-2.5 text-[12px] font-light focus:outline-none focus:border-neutral-300 bg-white" />
              </div>
              <div className="relative">
                <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
                  className="border border-neutral-100 px-4 py-2.5 text-[12px] font-light focus:outline-none appearance-none pr-8 bg-white">
                  <option value="All">All Categories</option>
                  {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-3.5 text-neutral-400 pointer-events-none" />
              </div>
            </div>
            {loading ? (
              <div className="flex flex-col gap-2">{[1,2,3,4].map((i) => <div key={i} className="h-14 bg-neutral-100 animate-pulse" />)}</div>
            ) : (
              <div className="bg-white border border-neutral-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-neutral-50">
                    <tr>
                      {['Image', 'Product Name', 'Category', 'Price', 'Sizes', ''].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-[9px] tracking-[0.25em] text-neutral-400 uppercase font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {filtered.map((p) => (
                      <tr key={p.id} className="hover:bg-neutral-50/50 transition-colors group">
                        <td className="px-4 py-3">
                          {p.image_url
                            ? <CatalogImage src={p.image_url} alt="" width={36} height={44} className="w-9 h-11 object-contain object-center" />
                            : <div className="w-9 h-11 bg-neutral-100" />}
                        </td>
                        <td className="px-4 py-3"><p className="text-[12px] font-medium text-neutral-800">{p.name}</p></td>
                        <td className="px-4 py-3"><span className="text-[11px] text-neutral-400">{p.category}</span></td>
                        <td className="px-4 py-3"><span className="text-[12px] text-neutral-700">{fmt(p.price)}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 flex-wrap">
                            {(p.sizes ?? []).map((s) => (
                              <span key={s} className="text-[9px] border border-neutral-200 px-1.5 py-0.5 text-neutral-500">{s}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-neutral-100 rounded transition-colors">
                              <Edit2 size={13} strokeWidth={1.5} className="text-neutral-500" />
                            </button>
                            <button onClick={() => deleteProduct(p.id)} className="p-1.5 hover:bg-red-50 rounded transition-colors">
                              <Trash2 size={13} strokeWidth={1.5} className="text-red-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && <p className="text-center py-12 text-[12px] text-neutral-300">{productsError ? "Catalog unavailable. Retry loading data." : "No products found."}</p>}
              </div>
            )}
          </div>
        )}
</>; }
