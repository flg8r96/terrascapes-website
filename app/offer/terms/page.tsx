import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Prize odds and terms. The table comes live from the command center (the same table the draw
// uses), so the odds shown here can never differ from the odds applied.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Prize Odds and Terms | TerraScapes Landscaping",
  alternates: { canonical: "/offer/terms" },
  robots: { index: false, follow: true },
};

type Row = { id: string; label: string; kind: string; min: number | null; odds: number; terms: string };

async function load(): Promise<{ prizes: Row[]; expiryDays: number } | null> {
  const base = (process.env.COMMAND_CENTER_LEAD_URL || "https://command.thirdshiftautomation.com/api/lead").replace(
    /\/api\/lead$/,
    ""
  );
  try {
    const res = await fetch(`${base}/api/offer/prizes`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const json = await res.json();
    return json.ok ? { prizes: json.prizes, expiryDays: json.expiryDays } : null;
  } catch {
    return null;
  }
}

export default async function TermsPage() {
  const t = await load();
  return (
    <main>
      <SiteHeader />
      <section className="bg-[#050907] pt-[78px] text-white">
        <div className="mx-auto max-w-[720px] px-5 py-14 lg:py-20">
          <h1 className="text-3xl font-bold lg:text-4xl">Flyer prize odds and terms</h1>
          <ul className="mt-6 list-disc space-y-2 pl-5 text-white/85">
            <li>Open to homeowners planning a landscape project within the next 12 months.</li>
            <li>One prize per household. A repeat entry from the same phone number or address gets the same result.</li>
            <li>The result is decided by a random draw when you submit the form, using the odds below.</li>
            <li>Discounts apply to a signed TerraScapes landscape contract at or above the project minimum shown. They have no cash value.</li>
            <li>The watering stake is handed over at your on-site estimate for a qualifying project. It is not mailed.</li>
            {t && <li>Prizes are valid for {t.expiryDays} days from the day you spin.</li>}
            <li>TerraScapes may confirm eligibility when we call you to schedule the estimate.</li>
          </ul>
          <h2 className="mt-10 text-2xl font-bold">Prizes and odds</h2>
          {t ? (
            <table className="mt-4 w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/30 text-sm text-white/70">
                  <th className="py-2 pr-4">Prize</th>
                  <th className="py-2 pr-4">Chance</th>
                  <th className="py-2">Minimum project</th>
                </tr>
              </thead>
              <tbody>
                {t.prizes.map((p) => (
                  <tr key={p.id} className="border-b border-white/10">
                    <td className="py-2 pr-4 font-medium">{p.label}</td>
                    <td className="py-2 pr-4">{p.odds}%</td>
                    <td className="py-2">{p.min ? `$${p.min.toLocaleString("en-US")}` : "None"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-white/80">The odds table is unavailable right now. Please call (702) 600-1167.</p>
          )}
          <p className="mt-8 text-sm text-white/60">Questions? Call (702) 600-1167.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
