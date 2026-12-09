"use client";
import { useEffect, useState } from "react";
import { useDiscord, inDiscord, type Player } from "@/lib/useDiscord";

type Row = Player & { tries: number; done: boolean };

export default function Players({ tries, done }: { tries: number; done: boolean }) {
  const { session, error } = useDiscord();
  const [rows, setRows] = useState<Row[]>([]);
  const room = session?.room;
  const id = session?.me.id;
  const name = session?.me.name;
  const avatar = session?.me.avatar ?? null;

  // publier sa progression à chaque essai
  useEffect(() => {
    if (!room || !id) return;
    fetch("/.proxy/api/room", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ room, id, name, avatar, tries, done }),
    }).catch(() => {});
  }, [room, id, name, avatar, tries, done]);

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

  if (error) return <p className="players-msg">⚠️ {error}</p>;
  if (!session) return inDiscord() ? <p className="players-msg">connexion…</p> : null;

  return (
    <ul className="players">
      {rows.map((p) => (
        <li key={p.id} className={p.id === session.me.id ? "me" : ""}>
          <b>{p.name}</b> {p.done ? `✅ ${p.tries}` : `${p.tries}`}
        </li>
      ))}
    </ul>
  );
}