import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Flyer offer terms. The tiers come live from the command center (lib/marketing/prizes.js, the same
// table attached to each lead), so what is shown here can never differ from what is applied.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Flyer Offer Terms | TerraScapes Landscaping",
  alternates: { canonical: "/offer/terms" },
  robots: { index: false, follow: true },
};

type Tier = { min: number; off: number };

async function load(): Promise<{ tiers: Tier[]; expiryDays: number } | null> {
  const base = (process.env.COMMAND_CENTER_LEAD_URL || "https://command.thirdshiftautomation.com/api/lead").replace(
    /\/api\/lead$/,
    ""
  );
  try {
    const res = await fetch(`${base}/api/offer/prizes`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const json = await res.json();
    return json.ok && Array.isArray(json.tiers) ? { tiers: json.tiers, expiryDays: json.expiryDays } : null;
  } catch {
    return null;
  }
}

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default async function TermsPage() {
  const t = await load();
  return (
    <main>
      <SiteHeader />
      <section className="bg-[#050907] pt-[78px] text-white">
        <div className="mx-auto max-w-[720px] px-5 py-14 lg:py-20">
          <h1 className="text-3xl font-bold lg:text-4xl">Flyer offer terms</h1>
          <p className="mt-4 text-white/80">Offered by TerraScapes Landscaping, 4808 Martinelli Ct, Las Vegas, NV.</p>
          <h2 className="mt-8 text-2xl font-bold">Discount by contract amount</h2>
          {t ? (
            <table className="mt-4 w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/30 text-sm text-white/70">
                  <th className="py-2 pr-4">Signed contract (before tax)</th>
                  <th className="py-2 pr-4">Discount</th>
                </tr>
              </thead>
              <tbody>
                {t.tiers.map((x, i) => (
                  <tr key={x.min} className="border-b border-white/10">
                    <td className="py-2 pr-4">
                      {usd(x.min)}
                      {t.tiers[i + 1] ? ` to ${usd(t.tiers[i + 1].min - 1)}` : " or more"}
                    </td>
                    <td className="py-2 pr-4 font-medium">{usd(x.off)} off</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-white/80">The discount table is unavailable right now. Please call (702) 600-1167.</p>
          )}
          <ul className="mt-8 list-disc space-y-2 pl-5 text-white/85">
            <li>Every qualifying homeowner gets the same discount for their contract amount. There is no drawing or chance.</li>
            <li>Open to homeowners planning a landscape project within the next 12 months.</li>
            <li>Projects under {t ? usd(t.tiers[0].min) : "the lowest tier"} do not qualify for a discount.</li>
            <li>One discount per household. Not combined with other offers. Not redeemable for cash.</li>
            {t && <li>The contract must be signed within {t.expiryDays} days of the request.</li>}
            <li>The discount is taken off the signed contract price. The design consultation is free with no obligation.</li>
          </ul>
          <p className="mt-8 text-sm text-white/60">Questions? Call (702) 600-1167.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
