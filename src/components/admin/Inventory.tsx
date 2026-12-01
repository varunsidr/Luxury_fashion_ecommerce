"use client";


import { type AdminController } from "./useAdminController";
export default function Inventory({ page, products, productsError, restockStatus, restockProcessing, stockLoading, updateSizeStock, notifyRestockRequests, getSizeStock }: AdminController) { return <>
{/* Stock */}
        {page === "stock" && (
          <div className="p-8">
            <div className="mb-6">
              <h1 className="text-[20px] font-light text-neutral-800">Stock Management</h1>
              <button onClick={() => void notifyRestockRequests()} disabled={restockProcessing} className="mt-3 border border-neutral-300 px-4 py-2 text-xs disabled:opacity-50">{restockProcessing ? "Processing alerts…" : "Process due alerts"}</button>
              {restockStatus && <p role="status" className="mt-3 text-xs text-neutral-600">{restockStatus}</p>}
              <p className="text-[11px] text-neutral-400 mt-0.5">Size-based stock tracking</p>
            </div>
            {stockLoading ? <div className="h-32 bg-neutral-100 animate-pulse" /> : (
              <div className="bg-white border border-neutral-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-neutral-50"><tr>{["Product", "Size", "Units", "Status"].map((heading) => <th key={heading} className="px-4 py-3 text-left text-[9px] tracking-[0.25em] text-neutral-400 uppercase">{heading}</th>)}</tr></thead>
                  <tbody className="divide-y divide-neutral-50">
                    {products.flatMap((product) => {
                      if ((product.sizes ?? []).length === 0) {
                        return [{ product, size: "Overall", stock: product.stock ?? 0, overall: true }];
                      }
                      return product.sizes.map((size) => ({ product, size, stock: getSizeStock(product.id, size), overall: false }));
                    }).map((row) => (
                      <tr key={`${row.product.id}-${row.size}`}>
                        <td className="px-4 py-3 text-[12px] text-neutral-800">{row.product.name}</td>
                        <td className="px-4 py-3 text-[11px] text-neutral-500">{row.size}</td>
                        <td className="px-4 py-3">{row.overall ? <input type="number" min="0" defaultValue={row.stock} onBlur={(event) => updateSizeStock(row.product.id, null, Number(event.target.value))} className="w-20 border-b border-neutral-200 py-1 text-[12px] outline-none focus:border-black" /> : <input type="number" min="0" defaultValue={row.stock} onBlur={(event) => updateSizeStock(row.product.id, row.size, Number(event.target.value))} className="w-20 border-b border-neutral-200 py-1 text-[12px] outline-none focus:border-black" />}</td>
                        <td className="px-4 py-3 text-[10px] uppercase tracking-wide text-neutral-400">{row.stock === 0 ? "Out of stock" : row.stock < 5 ? "Low stock" : "Available"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length === 0 && <p className="p-8 text-center text-[12px] text-neutral-400">{productsError ? "Catalog unavailable. Retry loading data." : "No products found."}</p>}
              </div>
            )}
          </div>
        )}
</>; }
