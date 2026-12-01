"use client";

import Settings from "./admin/Settings";
import AdminSidebar from "./admin/AdminSidebar";
import Analytics from "./admin/Analytics";
import Customers from "./admin/Customers";
import Dashboard from "./admin/Dashboard";
import Inventory from "./admin/Inventory";
import Orders from "./admin/Orders";
import ProductForm from "./admin/ProductForm";
import Products from "./admin/Products";
import Reviews from "./admin/Reviews";
import { useAdminController,type Page } from "./admin/useAdminController";
export default function AdminApp({ initialPage }: { initialPage?: Page }) {
 const controller = useAdminController(initialPage);
 const { productsError, ordersError, mutationError, fetchProducts, fetchOrders } = controller;

  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden">

      <AdminSidebar {...controller} />
{/* Main */}
      <main className="flex-1 overflow-y-auto">
        {(productsError || ordersError || mutationError) && <div role="alert" className="m-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {productsError && <p>{productsError}</p>}{ordersError && <p>{ordersError}</p>}{mutationError && <p>{mutationError}</p>}
          {(productsError || ordersError) && <button className="mt-2 underline" onClick={() => { void fetchProducts(); void fetchOrders(); }}>Retry loading data</button>}
        </div>}
        <Dashboard {...controller} />

        <Products {...controller} />

        <ProductForm {...controller} />

        <Inventory {...controller} />

        <Orders {...controller} />

        <Customers {...controller} />

        <Analytics {...controller} />

        <Reviews {...controller} />

        <Settings {...controller} />


      </main>
    </div>
  );
}
