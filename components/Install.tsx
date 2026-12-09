"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/useData";

type InstallEvent = Event & { prompt: () => Promise<void> };

const TXT = {
  fr: {
    ios: "Pour régler les bugs graphiques, ajoute HissatsuDle à ton écran d'accueil : appuie sur Partager, puis « Sur l'écran d'accueil » !",
    android: "Installe HissatsuDle pour y jouer en plein écran.",
    install: "Installer",
    close: "Fermer",
  },
  en: {
    ios: "Add HissatsuDle to your home screen: tap Share, then “Add to Home Screen”.",
    android: "Install HissatsuDle to play it full screen.",
    install: "Install",
    close: "Close",
  },
};

export default function Install() {
  const [lang] = useLang();
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("installHidden")) return;

    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const small = matchMedia("(max-width: 760px)").matches;
    if (standalone || !small || location.hostname.endsWith("discordsays.com")) return;

    const ua = navigator.userAgent;
    // iOS n'a pas d'API d'installation, et seul Safari sait le faire
    if (/iphone|ipad|ipod/i.test(ua)) {
      if (!/CriOS|FxiOS|EdgiOS/.test(ua)) setIos(true);
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault(); // sinon Chrome affiche sa propre barre, moins visible
      setEvt(e as InstallEvent);
    };
    addEventListener("beforeinstallprompt", onPrompt);
    return () => removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const hide = () => {
    localStorage.setItem("installHidden", "1");
    setEvt(null);
    setIos(false);
  };

  if (!evt && !ios) return null;
  const t = TXT[lang === "fr" ? "fr" : "en"];

  return (
    <div className="install">
      <p>{ios ? t.ios : t.android}</p>
      {evt && (
        <button
          className="go"
          onClick={() => {
            evt.prompt();
            hide();
          }}
        >
          {t.install}
        </button>
      )}
      <button className="install-x" aria-label={t.close} onClick={hide}>
        ✕
      </button>
    </div>
  );
}
