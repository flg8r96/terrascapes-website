"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Flyer offer: qualifying form, then the wheel. The prize is drawn by the command center when the
// form is submitted (app/api/lead -> command center /api/lead); the wheel only shows that result.
// The printed-link cookie (ts_tc) is attached server-side by app/api/lead/route.ts.
const LEAD_ENDPOINT = process.env.NEXT_PUBLIC_LEAD_ENDPOINT || "/api/lead";

// Seven equal slices, six of them the stake, so the picture matches the 85/15 odds. Ids match
// lib/marketing/prizes.js in the command center.
const SLICES = [
  { id: "stake", text: "Free stake", color: "#e8742a" },
  { id: "stake", text: "Free stake", color: "#1f3d2b" },
  { id: "stake", text: "Free stake", color: "#e8742a" },
  { id: "none", text: "No prize", color: "#4b5563" },
  { id: "stake", text: "Free stake", color: "#1f3d2b" },
  { id: "stake", text: "Free stake", color: "#e8742a" },
  { id: "stake", text: "Free stake", color: "#1f3d2b" },
];
const SLICE = 360 / SLICES.length;
const SPIN_MS = 4500;
const WHEEL_BG = `conic-gradient(${SLICES.map((s, i) => `${s.color} ${i * SLICE}deg ${(i + 1) * SLICE}deg`).join(",")})`;

type Prize = { id: string; kind: string; label: string; terms: string };
type Result = { qualified: boolean; prize?: Prize; expiryDays?: number };
type Status = "idle" | "sending" | "spinning" | "done" | "error";

export function OfferLeadForm({ nameId }: { nameId?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [angle, setAngle] = useState(0);
  const [target, setTarget] = useState(0);

  // The wheel has to be on screen at 0 degrees before it gets its final angle, or the browser draws
  // it already stopped and nothing moves. Two frames: one to paint, one to start the transition.
  useEffect(() => {
    if (status !== "spinning") return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setAngle(target));
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStatus("done"), reduce ? 50 : SPIN_MS + 300);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [status, target]);

  function spinTo(prizeId: string) {
    const matches = SLICES.flatMap((s, n) => (s.id === prizeId ? [n] : []));
    const i = matches[Math.floor(Math.random() * matches.length)] ?? 0;
    const center = (i + 0.5) * SLICE;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTarget(360 * (reduce ? 0 : 6) - center);
    setStatus("spinning");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || status === "spinning") return;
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
          message: `Flyer offer spin.${notes ? ` ${notes}` : ""}`,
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
      if (json.offer.qualified && json.offer.prize) spinTo(json.offer.prize.id);
      else setStatus("done");
    } catch {
      setStatus("error");
      setMessage("Couldn’t reach us just now. Please call (702) 600-1167.");
    }
  }

  if (result && (status === "spinning" || status === "done")) {
    return (
      <div className="mt-8 text-center">
        {result.qualified && (
          <>
            <div className="relative mx-auto h-[300px] w-[300px]">
              <div
                className="absolute left-1/2 top-[-10px] z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-white"
                aria-hidden="true"
              />
              <div
                className="relative h-full w-full rounded-full border-4 border-white"
                style={{
                  background: WHEEL_BG,
                  transform: `rotate(${angle}deg)`,
                  transition: `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.1, 1)`,
                }}
                aria-hidden="true"
              >
                {SLICES.map((s, i) => (
                  <span
                    key={i}
                    className="absolute left-1/2 top-1/2 w-[110px] -translate-y-1/2 text-center text-sm font-bold text-white"
                    style={{
                      transformOrigin: "0 50%",
                      transform: `rotate(${(i + 0.5) * SLICE - 90}deg) translateX(34px)`,
                    }}
                  >
                    {s.text}
                  </span>
                ))}
              </div>
            </div>
            {status === "done" && result.prize?.kind === "none" && (
              <div className="mt-8" role="status">
                <p className="text-3xl font-bold">No prize this time</p>
                <p className="mt-3 text-white/80">Your on-site estimate is still free. We’ll call you to set it up.</p>
              </div>
            )}
            {status === "done" && result.prize && result.prize.kind !== "none" && (
              <div className="mt-8" role="status">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#e8742a]">You won</p>
                <p className="mt-1 text-3xl font-bold">{result.prize.label}</p>
                <p className="mt-3 text-white/80">{result.prize.terms}</p>
                <p className="mt-3 text-white/80">
                  We’ll call you to set up your on-site estimate. Prize valid for {result.expiryDays} days from today.
                </p>
              </div>
            )}
          </>
        )}
        {!result.qualified && (
          <div role="status">
            <p className="text-2xl font-bold">Thanks, we got your info.</p>
            <p className="mt-3 text-white/80">
              Prizes are for homeowners planning a landscape project in the next 12 months, so no spin this time. We’ll be
              in touch if we can help. Questions? Call (702) 600-1167.
            </p>
          </div>
        )}
        <p className="mt-6 text-sm text-white/60">
          <a className="underline" href="/offer/terms">
            Prize odds and terms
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
          {status === "sending" ? "Sending…" : "Spin the wheel"}
        </Button>
        <p className="mt-3 text-xs text-white/60">
          85% chance of a free watering stake, 15% chance of no prize. For homeowners planning a landscape project.{" "}
          <a className="underline" href="/offer/terms">
            Odds and terms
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
