import Home from "@/components/Home";
import { canonicalMetadata } from "@/lib/discovery";
export const metadata = canonicalMetadata("/");
export default function HomePage() { return <Home />; }
