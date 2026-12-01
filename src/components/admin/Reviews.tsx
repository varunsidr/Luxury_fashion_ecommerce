"use client";

import AdminReviewQueue from "@/components/AdminReviewQueue";

import { type AdminController } from "./useAdminController";
export default function Reviews({ page }: AdminController) { return <>
{/* Reviews */}
        {page === "reviews" && <AdminReviewQueue />}
</>; }
