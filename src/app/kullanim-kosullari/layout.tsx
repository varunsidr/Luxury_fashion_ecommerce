import { canonicalMetadata } from "@/lib/discovery";
export const metadata = canonicalMetadata("/terms");
export default function TermsLayout({ children }: { children: React.ReactNode }) { return children; }
