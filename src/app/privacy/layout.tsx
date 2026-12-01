import { canonicalMetadata } from "@/lib/discovery";
export const metadata = canonicalMetadata("/privacy");
export default function PrivacyLayout({ children }: { children: React.ReactNode }) { return children; }
