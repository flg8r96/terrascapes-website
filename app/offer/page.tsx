import type { Metadata } from "next";
import { LeadFocus } from "@/components/lead-focus";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { OfferLeadForm } from "@/components/offer-lead-form";

// Landing page for the printed flyer offer. The flyer's QR (/ad-<n>) is redirected here by the
// command center (campaign destination https://terrascapeslv.com/offer) after the scan is counted.
export const metadata: Metadata = {
  title: "Spin for a Free Watering Stake | TerraScapes Landscaping, Las Vegas",
  description: "Homeowners planning a landscape project: spin for a free watering stake.",
  alternates: { canonical: "/offer" },
  robots: { index: false, follow: true },
};

export default function OfferPage() {
  return (
    <main>
      <LeadFocus />
      <SiteHeader />
      <section className="bg-[#050907] pt-[78px] text-white">
        <div className="mx-auto max-w-[640px] px-5 py-14 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#e8742a]">Flyer offer</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight lg:text-5xl">Spin to win a free watering stake</h1>
          <p className="mt-4 text-lg text-white/80">
            For homeowners planning a landscape project. Tell us about your project, then spin. If you win, we bring your
            stake when we visit for your free on-site estimate.
          </p>
          <OfferLeadForm nameId="offer-name" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
