import type { Metadata } from "next";
import HomepagePreview from "../../components/public/homepage-edit/HomepagePreview";
export const metadata: Metadata = { title: "Homepage draft | PeaceWorks", robots: { index: false, follow: false } };
export default function Page() { return <HomepagePreview />; }
