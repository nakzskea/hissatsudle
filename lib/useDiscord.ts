"use client";
import { useEffect, useState } from "react";
import { DiscordSDK } from "@discord/embedded-app-sdk";

const CLIENT_ID = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID!;

export type Player = { id: string; name: string; avatar: string | null };
export type Session = { me: Player; room: string; channel: string | null; players: Player[] };

export const inDiscord = () =>
  typeof window !== "undefined" && location.hostname.endsWith("discordsays.com");

type Raw = { id: string; username: string; global_name?: string | null; avatar?: string | null };
const toPlayer = (u: Raw): Player => ({
  id: u.id,
  name: u.global_name || u.username,
  avatar: u.avatar ?? null,
});

export function useDiscord() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!inDiscord()) return;

    const sdk = new DiscordSDK(CLIENT_ID);
    let stop: (() => void) | undefined;

    (async () => {
      await sdk.ready();
      const { code } = await sdk.commands.authorize({
        client_id: CLIENT_ID,
        response_type: "code",
        state: "",
        prompt: "none",
        scope: ["identify"],
      });
      const res = await fetch("/.proxy/api/token", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) throw new Error(`token ${res.status}`);
      const { access_token } = await res.json();
      const auth = await sdk.commands.authenticate({ access_token });
      const me = toPlayer(auth.user as Raw);

      const apply = (d: { participants: Raw[] }) =>
        setSession({ me, room: sdk.instanceId, channel: sdk.channelId, players: d.participants.map(toPlayer) });

      // une première fois à la demande, puis à chaque entrée ou sortie
      apply(await sdk.commands.getInstanceConnectedParticipants());
      sdk.subscribe("ACTIVITY_INSTANCE_PARTICIPANTS_UPDATE", apply);
      stop = () => sdk.unsubscribe("ACTIVITY_INSTANCE_PARTICIPANTS_UPDATE", apply);
    })().catch((e) => setError(String(e?.message ?? e)));

    return () => stop?.();
  }, []);

  return { session, error };
}