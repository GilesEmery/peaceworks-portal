import type { Metadata } from "next";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import Exhibit from "./Exhibit";
import "./exhibit.css";

export const metadata: Metadata = {
  title: "4+4=8 | Alison Emery | PeaceWorks",
  description: "Explore 4+4=8, an acrylic painting by Alison Emery, and discover the story and colors behind the work.",
  robots: { index: false, follow: true },
};

export default function FourByFourPage() {
  return (
    <div className="portal-page">
      <SiteHeader />
      <main id="4plus4">
        <Exhibit />
      </main>
      <SiteFooter />
    </div>
  );
}
