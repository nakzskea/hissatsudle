"use client";
import { useEffect, useState } from "react";
import { DiscordSDK } from "@discord/embedded-app-sdk";

const CLIENT_ID = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID!;

export default function Activity() {
  const [user, setUser] = useState<{ username: string; global_name?: string | null } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const sdk = new DiscordSDK(CLIENT_ID);
      await sdk.ready();

      const { code } = await sdk.commands.authorize({
        client_id: CLIENT_ID,
        response_type: "code",
        state: "",
        prompt: "none",
        scope: ["identify"],
      });

      // Dans l'iframe, les appels à notre propre serveur passent par le proxy Discord
      const res = await fetch("/.proxy/api/token", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) throw new Error(`token: ${res.status}`);
      const { access_token } = await res.json();

      const auth = await sdk.commands.authenticate({ access_token });
      setUser(auth.user);
    })().catch((e) => setError(String(e)));
  }, []);

  if (error) return <p className="loading">{error}</p>;
  if (!user) return <p className="loading">…</p>;
  return <p className="loading">Salut {user.global_name || user.username} !</p>;
}
