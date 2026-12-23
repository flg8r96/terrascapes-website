"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";

// Flyer offer: qualifying form. Every qualifying homeowner gets the same contract-size discount
// (no wheel, no chance: Nevada's prize rules, NRS 598.136/598.137). The offer text comes from the
// command center (app/api/lead -> command center /api/lead, lib/marketing/prizes.js).
// The printed-link cookie (ts_tc) is attached server-side by app/api/lead/route.ts.
const LEAD_ENDPOINT = process.env.NEXT_PUBLIC_LEAD_ENDPOINT || "/api/lead";

type Prize = { id: string; kind: string; label: string; terms: string };
type Result = { qualified: boolean; prize?: Prize; expiryDays?: number };
type Status = "idle" | "sending" | "done" | "error";

export function OfferLeadForm({ nameId }: { nameId?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("company_url")) {
      setStatus("done");
      setResult({ qualified: false });
      return;
    }
    const notes = String(data.get("notes") || "").trim();
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: "terrascapes",
          source: "flyer-offer-page",
          service: "Landscape project (flyer offer)",
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          budget: "Not asked (flyer offer)",
          financing: "Not asked",
          message: `Flyer offer.${notes ? ` ${notes}` : ""}`,
          company_url: data.get("company_url"),
          offer: {
            homeowner: data.get("homeowner") === "yes",
            address: data.get("address"),
            zip: data.get("zip"),
            project: data.get("project"),
            timeline: data.get("timeline"),
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok || !json.offer) {
        setStatus("error");
        setMessage(json.error || "Something went wrong. Please call (702) 600-1167.");
        return;
      }
      window.gtag?.("event", "generate_lead", { method: "flyer-offer" });
      setResult(json.offer as Result);
      form.reset();
      setStatus("done");
    } catch {
      setStatus("error");
      setMessage("Couldn’t reach us just now. Please call (702) 600-1167.");
    }
  }

  if (result && status === "done") {
    return (
      <div className="mt-8 text-center" role="status">
        {result.qualified && result.prize ? (
          <>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#e8742a]">You’re all set</p>
            <p className="mt-1 text-3xl font-bold">{result.prize.label}</p>
            <p className="mt-3 text-white/80">{result.prize.terms}</p>
            <p className="mt-3 text-white/80">We’ll call you to set up your free design consultation.</p>
          </>
        ) : (
          <>
            <p className="text-2xl font-bold">Thanks, we got your info.</p>
            <p className="mt-3 text-white/80">
              The flyer discount is for homeowners planning a landscape project in the next 12 months. We’ll be in touch if
              we can help. Questions? Call (702) 600-1167.
            </p>
          </>
        )}
        <p className="mt-6 text-sm text-white/60">
          <a className="underline" href="/offer/terms">
            Offer terms
          </a>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid gap-3">
      <input className="field" id={nameId} name="name" placeholder="Full name" autoComplete="name" required />
      <input className="field" name="phone" placeholder="Phone number" type="tel" autoComplete="tel" required />
      <input className="field" name="email" placeholder="Email address (optional)" type="email" autoComplete="email" />
      <input className="field" name="address" placeholder="Street address" autoComplete="street-address" required minLength={5} />
      <input className="field" name="zip" placeholder="Zip code" inputMode="numeric" pattern="\d{5}" maxLength={5} autoComplete="postal-code" required />
      <select className="field" name="homeowner" defaultValue="" required>
        <option value="">Do you own this home?</option>
        <option value="yes">Yes, I’m the homeowner</option>
        <option value="no">No</option>
      </select>
      <select className="field" name="project" defaultValue="" required>
        <option value="">What are you considering?</option>
        <option value="redesign">Yard redesign</option>
        <option value="turf">Turf removal / new turf</option>
        <option value="hardscape">Patio, pavers or hardscape</option>
        <option value="irrigation">Irrigation or drip system</option>
        <option value="maintenance">Landscape maintenance</option>
        <option value="looking">Just looking</option>
      </select>
      <select className="field" name="timeline" defaultValue="" required>
        <option value="">When are you planning to start?</option>
        <option value="3mo">Within 3 months</option>
        <option value="3-12mo">In 3 to 12 months</option>
        <option value="later">More than a year from now</option>
      </select>
      <textarea className="field min-h-20 resize-y" name="notes" placeholder="Anything we should know? (optional)" />
      <div aria-hidden="true" className="hidden">
        <label>
          Company URL
          <input name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Button type="submit" disabled={status === "sending"} className="w-full">
          {status === "sending" ? "Sending…" : "Book my free consultation"}
        </Button>
        <p className="mt-3 text-xs text-white/60">
          For homeowners planning a landscape project. One discount per household.{" "}
          <a className="underline" href="/offer/terms">
            Offer terms
          </a>
        </p>
        {message && (
          <p className={`mt-3 text-sm font-medium ${status === "error" ? "text-red-300" : "text-white"}`} role="status">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
