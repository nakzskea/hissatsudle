"use client";
import { useDiscord, inDiscord } from "@/lib/useDiscord";

export default function Players() {
  const { session, error } = useDiscord();
  if (error) return <p className="players">⚠️ {error}</p>;
  if (!session) return inDiscord() ? <p className="players">connexion…</p> : null;
  return (
    <p className="players">
      {session.players.map((p) => (p.id === session.me.id ? `${p.name} (toi)` : p.name)).join(" · ")}
    </p>
  );
}