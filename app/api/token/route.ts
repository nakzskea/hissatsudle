// Échange le code OAuth contre un token. Côté serveur uniquement : le client_secret
// ne doit jamais atteindre le navigateur.
export async function POST(req: Request) {
  const { code } = await req.json();
  if (typeof code !== "string" || !code) return new Response("bad code", { status: 400 });

  const res = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID!,
      client_secret: process.env.DISCORD_CLIENT_SECRET!,
      grant_type: "authorization_code",
      code,
    }),
  });

  if (!res.ok) return new Response("oauth failed", { status: 502 });
  const { access_token } = await res.json();
  return Response.json({ access_token });
}
