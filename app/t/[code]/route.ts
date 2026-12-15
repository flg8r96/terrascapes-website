// Public redirect for printed tracking links. Asks the command center where the code points and
// records the visit, then sends a temporary, never-cached redirect. A printed link must never
// die: if the command center is slow, down, or does not know the code, the visitor still lands on
// the site (last destination seen for that code, else the home page).
import { CODE_RE, TRACK_COOKIE } from "@/lib/tracking";

export const dynamic = "force-dynamic";

const HIT_URL = process.env.COMMAND_CENTER_TRACK_URL || "https://command.thirdshiftautomation.com/api/track/hit";
const lastSeen = new Map<string, string>();

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toLowerCase();
  const site = process.env.SITE_ORIGIN || "https://terrascapeslv.com";
  if (!CODE_RE.test(code)) return redirect(`${site}/`);

  const test = new URL(request.url).searchParams.has("test");
  const headers = request.headers;
  let url = lastSeen.get(code) || `${site}/?tc=${code}`;
  let known = lastSeen.has(code);
  try {
    const res = await fetch(HIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.MKT_TRACK_KEY ? { "x-track-key": process.env.MKT_TRACK_KEY } : {}),
      },
      body: JSON.stringify({
        code,
        test,
        method: request.method,
        ua: headers.get("user-agent") || "",
        ip: headers.get("cf-connecting-ip") || (headers.get("x-forwarded-for") || "").split(",")[0].trim(),
        referrer: headers.get("referer") || "",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    const data = await res.json();
    if (res.ok && data.ok && typeof data.url === "string" && data.url.startsWith("https://")) {
      url = data.url;
      known = true;
      lastSeen.set(code, url);
    } else if (res.status === 404) {
      url = `${site}/`;
      known = false;
    }
  } catch {
    console.error(`tracking lookup failed for ${code}`);
    known = true; // keep attribution while the command center is unreachable
  }

  const response = redirect(url);
  // Remembered for 90 days so a later inquiry from this visitor is credited to the code.
  if (known && !test) {
    response.headers.append("Set-Cookie", `${TRACK_COOKIE}=${code}; Path=/; Max-Age=7776000; SameSite=Lax; Secure; HttpOnly`);
  }
  return response;
}

function redirect(location: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex" },
  });
}
