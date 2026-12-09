export const runtime = "nodejs";

const BASE = process.env.KV_REST_API_URL!;
const TOKEN = process.env.KV_REST_API_TOKEN!;

// API REST Upstash : les arguments passent dans le chemin, la valeur longue dans le corps
async function kv(path: string[], body?: string) {
  const res = await fetch(`${BASE}/${path.map(encodeURIComponent).join("/")}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`kv ${res.status}`);
  return (await res.json()).result;
}

const key = (room: string) => `room:${room}`;

export async function GET(req: Request) {
  const room = new URL(req.url).searchParams.get("room");
  if (!room) return Response.json({ players: [] });
  // hgetall renvoie [champ, valeur, champ, valeur, …]
  const flat = ((await kv(["hgetall", key(room)])) ?? []) as string[];
  const players = [];
  for (let i = 1; i < flat.length; i += 2) players.push(JSON.parse(flat[i]));
  return Response.json({ players });
}

export async function POST(req: Request) {
  const { room, id, name, avatar, tries, done, grid } = await req.json();
  if (typeof room !== "string" || typeof id !== "string" || !room || !id)
    return new Response("bad request", { status: 400 });

  const value = JSON.stringify({
    id,
    name: String(name ?? "").slice(0, 40),
    avatar: avatar ? String(avatar).slice(0, 64) : null,
    tries: Math.min(Number(tries) || 0, 999),
    done: !!done,
    grid: String(grid ?? "").slice(0, 600),
  });

  // un champ par joueur : deux joueurs qui écrivent en même temps ne s'écrasent pas
  await kv(["hset", key(room), id], value);
  await kv(["expire", key(room), "86400"]);
  return Response.json({ ok: true });
}