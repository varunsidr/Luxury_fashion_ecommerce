"use client";

import AdminDialog from "@/components/AdminDialog";

import { type AdminController } from "./useAdminController";
export default function Customers({ page, setPage, profiles, profilesLoading, profilesError, selectedProfile, setSelectedProfile, setOrderSearch, fetchProfiles }: AdminController) { return <>
{/* Users */}
        {page === "users" && (
          <div className="p-8">
            <div className="mb-6">
              <h1 className="text-[20px] font-light text-neutral-800">Users</h1>
              <p className="text-[11px] text-neutral-400 mt-0.5">Manage user profiles</p>
            </div>
            {profilesError && <div className="mb-5 border border-red-200 p-4"><p role="alert" className="text-sm text-red-800">{profilesError}</p><button onClick={fetchProfiles} className="mt-2 min-h-11 border-b border-neutral-500 text-sm">Retry users</button></div>}
            {profilesLoading ? (
              <div className="flex flex-col gap-2">{[1,2,3].map((i) => <div key={i} className="h-14 bg-neutral-100 animate-pulse" />)}</div>
            ) : (
              <div className="bg-white border border-neutral-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-neutral-50">
                    <tr>
                      {['User', 'Full Name', 'Updated', ''].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-[9px] tracking-[0.25em] text-neutral-400 uppercase font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {profiles.map((p) => (
                      <tr key={p.id} className="hover:bg-neutral-50/50 transition-colors group">
                        <td className="px-4 py-3"><p className="text-[12px] font-medium text-neutral-800">{p.id}</p></td>
                        <td className="px-4 py-3"><span className="text-[11px] text-neutral-400">{p.full_name ?? '-'}</span></td>
                        <td className="px-4 py-3"><span className="text-[12px] text-neutral-700">{p.updated_at ? new Date(p.updated_at).toLocaleString() : '-'}</span></td>
                        <td className="px-4 py-3 text-right"><button onClick={() => setSelectedProfile(p)} className="min-h-11 px-3 text-xs text-neutral-700">View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
{selectedProfile && <AdminDialog title="Customer profile" onClose={() => setSelectedProfile(null)}>
          <dl className="space-y-4 text-sm"><div><dt className="text-neutral-500">Full name</dt><dd className="mt-1">{selectedProfile.full_name || "Not provided"}</dd></div><div><dt className="text-neutral-500">User ID</dt><dd className="mt-1 break-all">{selectedProfile.id}</dd></div><div><dt className="text-neutral-500">Profile updated</dt><dd className="mt-1">{selectedProfile.updated_at ? new Date(selectedProfile.updated_at).toLocaleString() : "Not available"}</dd></div></dl>
          <p className="mt-6 text-sm text-neutral-600">Profile information is read-only. Email and account changes are not exposed here.</p>
          <button onClick={() => { setOrderSearch(selectedProfile.id); setPage("orders"); setSelectedProfile(null); }} className="mt-5 min-h-11 border border-neutral-300 px-4 text-sm">View customer orders</button>
        </AdminDialog>}
</>; }
