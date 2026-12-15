const endpoint = "https://script.google.com/macros/s/AKfycby0q0UUbAQRb7O-r9XIn5Ki9AUv6oQmaVXMKmkqSITJHnsE6cYhrFaw9SbVSs5Y3p4/exec";
const reply = (success, status) => Response.json({success}, {status, headers:{"Cache-Control":"no-store"}});
export async function onRequest({request, env}) {
  if (request.method !== "POST") return reply(false,405);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(false,403);
  if (!env.RSVP_SECRET) return reply(false,503);
  try {
    const raw = await request.text();
    if (raw.length > 50000) return reply(false,413);
    const input = new URLSearchParams(raw);
    const name = (input.get("guest-name") || "").trim();
    const attendance = input.get("attendance") || "";
    const message = input.get("message") || "";
    if (input.get("bot-field") || !name || name.length > 200 || message.length > 3000 || !["Joyfully accepts","Regretfully declines"].includes(attendance)) return reply(false,400);
    const body = new URLSearchParams({"guest-name":name,attendance,message,secret:env.RSVP_SECRET});
    const upstream = await fetch(endpoint,{method:"POST",body,redirect:"follow"});
    if (!upstream.ok || (await upstream.json()).success !== true) return reply(false,502);
    return reply(true,200);
  } catch { return reply(false,502); }
}
