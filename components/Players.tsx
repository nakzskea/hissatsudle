"use client";
import { useEffect, useRef, useState } from "react";
import { useDiscord, inDiscord, type Player } from "@/lib/useDiscord";

type Row = Player & { tries: number; done: boolean; grid?: string };

const CLS: Record<string, string> = { o: "ok", p: "part", n: "no" };

// Le premier /avatars est le mapping Discord, le second fait partie de l'URL du CDN
const face = (p: Row) => (p.avatar ? `/avatars/avatars/${p.id}/${p.avatar}.png?size=32` : null);

export default function Players({ tries, done, grid }: { tries: number; done: boolean; grid: string[] }) {
  const { session, error } = useDiscord();
  const [rows, setRows] = useState<Row[]>([]);
  const room = session?.room;
  const channel = session?.channel;
  const id = session?.me.id;
  const name = session?.me.name;
  const avatar = session?.me.avatar ?? null;
  const gridText = grid.join("\n"); // une chaîne : sinon la dépendance change à chaque rendu

  // publier sa progression à chaque essai
  useEffect(() => {
    if (!room || !id) return;
    fetch("/.proxy/api/room", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ room, id, name, avatar, tries, done, grid: gridText }),
    }).catch(() => {});
  }, [room, id, name, avatar, tries, done, gridText]);

  // relire celle des autres, en pause quand l'onglet n'est pas visible
  useEffect(() => {
    if (!room) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      if (document.visibilityState === "visible") {
        try {
          const r = await fetch(`/.proxy/api/room?room=${encodeURIComponent(room)}`, { cache: "no-store" });
          setRows((await r.json()).players);
        } catch {}
      }
      timer = setTimeout(tick, 3500);
    };
    tick();
    return () => clearTimeout(timer);
  }, [room]);

  // annoncer la victoire dans le salon, une seule fois
  const sent = useRef(false);
  useEffect(() => {
    if (!done || sent.current || !room || !id || !channel) return;
    sent.current = true;
    fetch("/.proxy/api/announce", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ room, channel, id, name, tries, grid: gridText }),
    }).catch(() => {});
  }, [done, room, id, channel]);

  if (error) return <p className="players-msg">⚠️ {error}</p>;
  if (!session) return inDiscord() ? <p className="players-msg">connexion…</p> : null;

  // soi d'abord, puis les plus avancés
  const sorted = [...rows].sort((a, b) => (a.id === id ? -1 : b.id === id ? 1 : a.tries - b.tries));

  return (
    <ul className="players">
      {sorted.map((p) => {
        const src = face(p);
        return (
          <li key={p.id} className={p.id === id ? "me" : ""}>
            <div className="who">
              {src ? <img src={src} alt="" /> : <span className="face">{p.name[0]}</span>}
              <b>{p.name}</b>
              <em>{p.done ? `✅ ${p.tries}` : p.tries}</em>
            </div>
            {(p.grid ?? "").split("\n").filter(Boolean).map((line, i) => (
              <div className="mini" key={i}>
                {[...line].map((ch, j) => <span key={j} className={CLS[ch] ?? "no"} />)}
              </div>
            ))}
          </li>
        );
      })}
    </ul>
  );
}