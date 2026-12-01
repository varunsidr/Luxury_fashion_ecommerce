"use client";

import AdminDialog from "@/components/AdminDialog";
import { orderTransitions } from "@/lib/orderLifecycle";
import {
Search
} from "lucide-react";

import { type AdminController } from "./useAdminController";
export default function Orders({ page, orders, ordersLoading, ordersError, updatingOrder, selectedOrder, setSelectedOrder, orderSearch, setOrderSearch, orderStatusFilter, setOrderStatusFilter, updateOrderStatus, filteredOrders, fmt }: AdminController) { return <>
{/* Orders */}
        {page === "orders" && (
          <div className="p-8">
            <div className="mb-6">
              <h1 className="text-[20px] font-light text-neutral-800">Orders</h1>
              <p className="text-[11px] text-neutral-400">{ordersLoading || ordersError ? "Unavailable" : orders.length} total orders · update fulfillment status</p>
            </div>

            <div className="mb-5 flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-300" />
                <input value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} placeholder="Search order ID or user ID" className="w-full border border-neutral-100 bg-white py-2.5 pl-9 pr-4 text-[11px] outline-none focus:border-neutral-300" />
              </div>
              <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)} className="border border-neutral-100 bg-white px-4 py-2.5 text-[11px] outline-none focus:border-neutral-300">
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {ordersLoading ? (
              <div className="flex flex-col gap-2">{[1,2,3].map((i) => <div key={i} className="h-12 bg-neutral-100 animate-pulse" />)}</div>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-neutral-100 p-6">No orders found.</div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-neutral-100 p-6 text-[12px] text-neutral-500">No orders match the current filters.</div>
            ) : (
              <div className="bg-white border border-neutral-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-neutral-50">
                    <tr>
                      {['Order ID', 'User', 'Total', 'Status', 'Placed', ''].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-[9px] tracking-[0.25em] text-neutral-400 uppercase font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-neutral-50/50 transition-colors group">
                        <td className="px-4 py-3"><p className="text-[12px] font-medium text-neutral-800">{String(o.id).slice(0,8)}</p></td>
                        <td className="px-4 py-3"><span className="text-[11px] text-neutral-400">{o.user_id ?? '-'}</span></td>
                        <td className="px-4 py-3"><span className="text-[12px] text-neutral-700">{fmt(Number(o.total) || 0)}</span></td>
                        <td className="px-4 py-3"><span className="inline-flex border border-neutral-200 px-2 py-1 text-[10px] uppercase tracking-wide text-neutral-500">{o.status}</span></td>
                        <td className="px-4 py-3"><span className="text-[11px] text-neutral-400">{o.placed_at ? new Date(o.placed_at).toLocaleString() : '-'}</span></td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setSelectedOrder(o)} className="text-[10px] text-neutral-500 hover:text-neutral-800">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}


            {selectedOrder && <AdminDialog title={"Order " + String(selectedOrder.id).slice(0,8)} onClose={() => setSelectedOrder(null)}>
              <p className="mb-4 break-all text-xs text-neutral-600">Customer: {selectedOrder.user_id ?? "Not available"}</p>
              <label className="text-sm">Order status<select aria-label="Order status" disabled={updatingOrder !== null || !(orderTransitions[selectedOrder.status]?.length)} value={selectedOrder.status} onChange={event => updateOrderStatus(selectedOrder.id, event.target.value)} className="ml-3 min-h-11 border border-neutral-300 px-3">{[selectedOrder.status, ...(orderTransitions[selectedOrder.status] ?? [])].map(status => <option key={status}>{status}</option>)}</select></label>
              {(selectedOrder.status === "pending" || selectedOrder.status === "processing") && <p className="mt-3 text-xs leading-5 text-neutral-600">Cancelling restores available product inventory once. Shipped or completed orders cannot be cancelled.</p>}
              {ordersError && <p role="alert" className="mt-4 text-sm text-red-800">{ordersError}</p>}
              <h3 className="mt-6 text-sm font-medium">Items</h3>
              <div className="divide-y divide-neutral-200">{(selectedOrder.order_items ?? []).map(item => <div key={item.id} className="flex justify-between gap-4 py-4 text-sm"><div><p>{item.products?.name ?? "Removed product"}</p><p className="mt-1 text-neutral-600">Quantity: {item.quantity}{item.size ? " · Size: " + item.size : ""}{item.color ? " · Color: " + item.color : ""}</p></div><p>{fmt(Number(item.unit_price) * item.quantity)}</p></div>)}</div>
              <h3 className="mt-6 text-sm font-medium">Demo shipping address</h3>
              <address className="mt-2 whitespace-pre-line text-sm not-italic leading-6 text-neutral-700">{selectedOrder.shipping_address ? ["fullName", "address", "city", "postalCode", "phone"].map(key => selectedOrder.shipping_address?.[key]).filter(Boolean).join("\n") : "Not available for this order."}</address>
              <p className="mt-5 text-sm">Payment: {selectedOrder.payment_method === "card_demo" ? "Demo card" : selectedOrder.payment_method === "cash_on_delivery" ? "Simulated cash on delivery" : "Not available"}</p>
              <div className="mt-5 flex justify-between border-t border-neutral-200 pt-4 text-sm"><span>Total</span><strong>{fmt(Number(selectedOrder.total) || 0)}</strong></div>
            </AdminDialog>}
          </div>
        )}
</>; }
