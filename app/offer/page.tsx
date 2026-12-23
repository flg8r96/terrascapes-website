import type { Metadata } from "next";
import { LeadFocus } from "@/components/lead-focus";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { OfferLeadForm } from "@/components/offer-lead-form";

// Landing page for the printed flyer offer. The flyer's QR (/ad-<n>) is redirected here by the
// command center (campaign destination https://terrascapeslv.com/offer) after the scan is counted.
// Tiers match TIERS in the command center's lib/marketing/prizes.js (the terms page reads them live).
export const metadata: Metadata = {
  title: "Save up to $2,000 on Your New Yard | TerraScapes Landscaping, Las Vegas",
  description: "Flyer offer: $500 off $25k+, $1,000 off $50k+, $2,000 off $100k+ landscape projects. Book a free design consultation.",
  alternates: { canonical: "/offer" },
  robots: { index: false, follow: true },
};

const TIERS = [
  { off: "$500 off", min: "projects $25,000+" },
  { off: "$1,000 off", min: "projects $50,000+" },
  { off: "$2,000 off", min: "projects $100,000+" },
];

export default function OfferPage() {
  return (
    <main>
      <LeadFocus />
      <SiteHeader />
      <section className="bg-[#050907] pt-[78px] text-white">
        <div className="mx-auto max-w-[640px] px-5 py-14 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#e8742a]">Flyer offer</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight lg:text-5xl">Save up to $2,000 on your new yard</h1>
          <ul className="mt-6 grid gap-2 sm:grid-cols-3">
            {TIERS.map((t) => (
              <li key={t.off} className="rounded-lg border border-white/20 px-4 py-3 text-center">
                <p className="text-xl font-bold text-[#e8742a]">{t.off}</p>
                <p className="text-sm text-white/80">{t.min}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-lg text-white/80">
            For homeowners planning a landscape project. Tell us about your yard and we’ll set up a free design
            consultation. The discount comes off your signed contract.
          </p>
          <OfferLeadForm nameId="offer-name" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
