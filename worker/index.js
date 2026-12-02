const SITE_HTML = __SITE_HTML__;
const allowedOrigins = new Set([
  "https://forwardari.com",
  "https://www.forwardari.com",
  "https://forwardari.ablazeleaf1.chatgpt.site"
]);

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" }
});
const clean = (value, max) => String(value || "").trim().slice(0, max);
const escapeText = (value) => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      const origin = request.headers.get("Origin");
      if (!origin || !allowedOrigins.has(origin)) return json({ error: "Forbidden" }, 403);
      if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return json({ error: "Unsupported content type" }, 415);
      let data;
      try { data = await request.json(); } catch { return json({ error: "Invalid request" }, 400); }
      if (clean(data.website, 200)) return json({ ok: true });
      const name = clean(data.name, 120);
      const email = clean(data.email, 254);
      const company = clean(data.company, 160);
      const topic = clean(data.topic, 120);
      const challenge = clean(data.challenge, 5000);
      if (!name || !challenge || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please check the required fields." }, 400);
      if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return json({ error: "Contact form is not configured." }, 503);

      const lines = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${company || "Not provided"}`,
        `Area: ${topic || "Not selected"}`,
        "",
        "Challenge:",
        challenge
      ];
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: [env.CONTACT_TO],
          reply_to: email,
          subject: `ForwardAri website inquiry from ${name}`,
          text: lines.join("\n")
        })
      });
      if (!emailResponse.ok) {
        console.error("ForwardAri contact delivery failed", emailResponse.status);
        return json({ error: "Message delivery failed." }, 502);
      }
      return json({ ok: true });
    }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const robots = [
      "User-agent: OAI-SearchBot",
      "User-agent: Claude-SearchBot",
      "User-agent: PerplexityBot",
      "User-agent: Googlebot",
      "User-agent: bingbot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: GPTBot",
      "User-agent: ClaudeBot",
      "User-agent: Google-Extended",
      "Disallow: /",
      "",
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/",
      "",
      "Sitemap: https://forwardari.com/sitemap.xml",
      ""
    ].join("\n");
    const discovery = { "/robots.txt": [robots, "text/plain"], "/sitemap.xml": ["<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"><url><loc>https://forwardari.com/</loc></url></urlset>\n", "application/xml"] };
    if (Object.hasOwn(discovery, url.pathname)) {
      const [body, type] = discovery[url.pathname];
      return new Response(request.method === "HEAD" ? null : body, { headers: { "content-type": type + "; charset=utf-8", "cache-control": "public, max-age=300" } });
    }
    if (url.pathname !== "/" && !url.pathname.startsWith("/api/")) return new Response(null, {
      status: 302,
      headers: { "location": new URL("/#/", request.url).toString(), "x-robots-tag": "noindex, nofollow" }
    });
    return new Response(request.method === "HEAD" ? null : SITE_HTML, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
    });
  }
};
