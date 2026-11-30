"use client";
import { useEffect } from "react";

// Marque la page quand elle tourne dans l'iframe Discord, pour que le CSS puisse compacter
export default function DiscordChrome() {
  useEffect(() => {
    if (location.hostname.endsWith("discordsays.com")) document.documentElement.dataset.discord = "1";
  }, []);
  return null;
}