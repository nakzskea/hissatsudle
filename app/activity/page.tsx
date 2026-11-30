"use client";
import { useEffect, useState } from "react";
import { DiscordSDK } from "@discord/embedded-app-sdk";

const CLIENT_ID = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID!;

// Styles en dur : pendant la mise au point, l'iframe ne doit pas dépendre du thème du site
const box: React.CSSProperties = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: "2rem",
  background: "#0e1630",
  color: "#fff",
  font: "500 1rem/1.5 system-ui, sans-serif",
  textAlign: "center",
};

export default function Activity() {
  const [step, setStep] = useState("démarrage…");

  useEffect(() => {
    (async () => {
      if (!CLIENT_ID) throw new Error("NEXT_PUBLIC_DISCORD_CLIENT_ID absent du build");

      setStep("SDK…");
      const sdk = new DiscordSDK(CLIENT_ID);
      await sdk.ready();

      setStep("autorisation…");
      const { code } = await sdk.commands.authorize({
        client_id: CLIENT_ID,
        response_type: "code",
        state: "",
        prompt: "none",
        scope: ["identify"],
      });

      setStep("token…");
      const res = await fetch("/.proxy/api/token", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) throw new Error(`token ${res.status} : ${await res.text()}`);
      const { access_token } = await res.json();

      setStep("authentification…");
      const auth = await sdk.commands.authenticate({ access_token });
      setStep(`Salut ${auth.user.global_name || auth.user.username} !`);
    })().catch((e) => setStep(`❌ ${e?.message ?? e}`));
  }, []);

  return <div style={box}>{step}</div>;
}
