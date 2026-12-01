"use client";

import CatalogImage from "@/components/CatalogImage";
import {
ChevronDown,Upload,
X
} from "lucide-react";

import { ALL_CATEGORIES,ALL_SIZES,type AdminController } from "./useAdminController";
export default function ProductForm({ page, uploading, form, setForm, editId, showForm, saving, imageInput, setImageInput, fileInputRef, closeForm, toggleSize, addImageUrl, removeImage, handleUpload, saveProduct, getSizeStock }: AdminController) { return <>
{/* Product Form (full add/edit UI) */}
        {page === "products" && showForm && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-[20px] font-light text-neutral-800">{editId ? "Edit Product" : "Add New Product"}</h1>
              <div className="flex items-center gap-3">
                <button onClick={closeForm} className="px-5 py-2.5 border border-neutral-200 text-[10px] tracking-[0.2em] uppercase text-neutral-500 hover:border-neutral-400 transition-colors">Cancel</button>
                <button onClick={saveProduct} disabled={saving || uploading || !form.name.trim() || !form.price}
                  className="px-6 py-2.5 bg-neutral-900 text-white text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-black transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
              <div className="flex flex-col gap-6">
                <div className="bg-white border border-neutral-100 p-6">
                  <p className="text-[10px] tracking-[0.25em] text-neutral-400 uppercase mb-5">Basic Information</p>
                  <div className="flex flex-col gap-5">
                    <div>
                      <label className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase block mb-2">Product Name *</label>
                      <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Product name"
                        className="w-full border-b border-neutral-200 py-2 text-[14px] font-light focus:outline-none focus:border-neutral-800 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase block mb-2">Category</label>
                      <div className="relative">
                        <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                          className="w-full border-b border-neutral-200 py-2 text-[13px] font-light focus:outline-none focus:border-neutral-800 appearance-none bg-transparent pr-6">
                          {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <ChevronDown size={13} className="absolute right-0 top-3 text-neutral-400 pointer-events-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase block mb-2">Price (INR) *</label>
                        <input aria-label="Product price" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="0"
                          className="w-full border-b border-neutral-200 py-2 text-[14px] font-light focus:outline-none focus:border-neutral-800 transition-colors" />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase block mb-2">Overall Stock</label>
                        <input aria-label="Overall stock" type="number" min="0" step="1" disabled={form.sizes.length > 0 || editId !== null} value={form.sizes.length ? form.sizes.reduce((total, size) => total + (editId ? getSizeStock(editId, size) : 0), 0) : form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} placeholder="0"
                          className="w-full border-b border-neutral-200 py-2 text-[14px] font-light focus:outline-none focus:border-neutral-800 transition-colors" />
                        {editId && <p className="mt-2 text-xs text-neutral-500">Change quantities on Stock Management. Removing all sizes starts overall stock at zero.</p>}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-white border border-neutral-100 p-6">
                  <p className="text-[10px] tracking-[0.25em] text-neutral-400 uppercase mb-5">Description</p>
                  <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Product description..." rows={5}
                    className="w-full text-[13px] font-light focus:outline-none resize-none placeholder:text-neutral-300 text-neutral-700 leading-relaxed" />
                </div>
                <div className="bg-white border border-neutral-100 p-6">
                  <p className="text-[10px] tracking-[0.25em] text-neutral-400 uppercase mb-5">Sizes</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_SIZES.map((size) => (
                      <button key={size} onClick={() => toggleSize(size)}
                        className={`px-3 py-1.5 text-[11px] font-medium border transition-colors ${
                          form.sizes.includes(size) ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 text-neutral-500 hover:border-neutral-500"
                        }`}>
                        {size}
                      </button>
                    ))}
                  </div>
                  {form.sizes.length > 0 && (
                    <p className="text-[10px] text-neutral-400 mt-3">Retained sizes keep their stock; new sizes start at zero. Removing a size removes its stock. Edit size quantities on Stock Management.</p>
                  )}
                </div>
              </div>
              <div className="bg-white border border-neutral-100 p-6 h-fit">
                <p className="text-[10px] tracking-[0.25em] text-neutral-400 uppercase mb-5">Images</p>
                {form.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative aspect-[3/4] bg-neutral-50 overflow-hidden group">
                        <CatalogImage src={img} alt="" fill sizes="(max-width: 1023px) 25vw, 160px" className="object-contain object-center" />
                        {i === 0 && <span className="absolute bottom-0 left-0 right-0 bg-neutral-900/70 text-white text-[8px] text-center py-0.5 tracking-wider">MAIN</span>}
                        <button onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-white/90 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"><X size={11} /></button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mb-3">
                  <input
                    value={imageInput}
                    onChange={(e) => setImageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addImageUrl();
                    }}
                    placeholder="Paste URL..."
                    className="flex-1 border border-neutral-100 px-3 py-2 text-[11px] font-light focus:outline-none focus:border-neutral-300 transition-colors"
                  />
                  <button onClick={addImageUrl} className="px-3 py-2 bg-neutral-100 text-[11px] text-neutral-600 hover:bg-neutral-200 transition-colors">Add</button>
                </div>
                <button disabled={uploading || saving} onClick={() => fileInputRef.current?.click()}
                  className="w-full border border-dashed border-neutral-200 py-5 flex flex-col items-center gap-2 hover:border-neutral-400 transition-colors text-neutral-400 hover:text-neutral-600">
                  <Upload size={18} strokeWidth={1.5} />
                  <span className="text-[10px] tracking-wide">{uploading ? "Uploading…" : "Upload File"}</span>
                </button>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
              </div>
            </div>
          </div>
        )}
</>; }
