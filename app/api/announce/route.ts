export const runtime = "nodejs";

const BASE = process.env.KV_REST_API_URL!;
const TOKEN = process.env.KV_REST_API_TOKEN!;
const BOT = process.env.DISCORD_BOT_TOKEN!;

const EMOJI: Record<string, string> = { o: "🟩", p: "🟧", n: "⬜" };

export async function POST(req: Request) {
  const { room, channel, id, name, tries, grid } = await req.json();
  if (!room || !channel || !id) return new Response("bad request", { status: 400 });

  // SET NX : un seul message par joueur et par salon, même si la page est rechargée
  const lock = await fetch(
    `${BASE}/set/${encodeURIComponent(`said:${room}:${id}`)}/1/NX/EX/86400`,
    { headers: { Authorization: `Bearer ${TOKEN}` }, cache: "no-store" }
  ).then((r) => r.json());
  if (!lock.result) return Response.json({ ok: true, skipped: true });

  const art = String(grid ?? "")
    .split("\n")
    .map((l) => [...l].map((c) => EMOJI[c] ?? "⬜").join(""))
    .join("\n");

  await fetch(`https://discord.com/api/v10/channels/${channel}/messages`, {
    method: "POST",
    headers: { Authorization: `Bot ${BOT}`, "content-type": "application/json" },
    body: JSON.stringify({
      content: `**${String(name ?? "").slice(0, 40)}** a trouvé le HissatsuDle du jour en **${Number(tries) || 0}** essais\n${art}`,
      allowed_mentions: { parse: [] },
    }),
  });

  return Response.json({ ok: true });
}