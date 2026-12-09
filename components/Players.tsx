"use client";
import { useDiscord } from "@/lib/useDiscord";

export default function Players() {
  const session = useDiscord();
  if (!session) return null;
  return (
    <p className="players">
      {session.players.map((p) => (p.id === session.me.id ? `${p.name} (toi)` : p.name)).join(" · ")}
    </p>
  );
}