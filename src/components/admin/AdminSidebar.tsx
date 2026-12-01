"use client";

import {
LogOut
} from "lucide-react";
import Link from "next/link";

import type { AdminController } from "./useAdminController";
export default function AdminSidebar({ page, setPage, setShowForm, loggingOut, logoutError, logout, navItems }: AdminController) { return <> {/* Sidebar */}
      <aside className="w-56 bg-neutral-900 flex flex-col flex-shrink-0">
        <div className="px-6 py-6 border-b border-neutral-800">
          <p className="text-white text-[13px] tracking-[0.25em] font-light">zeouf</p>
          <p className="text-neutral-500 text-[9px] tracking-[0.3em] uppercase mt-0.5">Admin Panel</p>
          <Link href="/" className="inline-flex items-center gap-1.5 mt-3 text-neutral-500 hover:text-neutral-300 transition-colors text-[9px] tracking-[0.2em] uppercase">
            ← Back to Site
          </Link>
        </div>
        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setPage(item.id); setShowForm(false); }}
              className={`w-full flex items-center gap-3 px-6 py-3 text-[11px] tracking-[0.15em] uppercase transition-colors ${
                page === item.id ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-white hover:bg-neutral-800/50"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="px-6 py-4 border-t border-neutral-800">
          {logoutError && <p role="alert" className="mb-3 text-xs text-red-300">{logoutError}</p>}
          <button onClick={logout} disabled={loggingOut} className="flex items-center gap-3 text-neutral-500 hover:text-white transition-colors text-[11px] tracking-[0.15em] uppercase disabled:opacity-50">
            <LogOut size={15} strokeWidth={1.5} />
            {loggingOut ? "Signing out…" : "Logout"}
          </button>
        </div>
      </aside>

       </>; }
