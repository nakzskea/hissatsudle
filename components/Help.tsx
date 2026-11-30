"use client";
import { useState } from "react";
import type { Lang } from "@/lib/data";

// Légende des couleurs, seulement pour HissatsuDle
const legend = (items: [string, string][]) => (
  <ul className="legend">
    {items.map(([cls, txt]) => (
      <li key={cls}>
        <span className={`swatch ${cls}`} />
        {txt}
      </li>
    ))}
  </ul>
);

const TXT = {
  fr: {
    title: "Comment ça marche",
    close: "Fermer",
    dle: (
      <>
        <p>
          Trouve la technique du jour. Chaque essai compare dix critères avec la bonne réponse :
        </p>
        {legend([
          ["ok", "identique"],
          ["part", "en partie juste (plusieurs éléments, plusieurs joueurs…)"],
          ["no", "faux"],
        ])}
        <p>
          Une flèche à côté d&apos;un nombre indique que la bonne réponse est plus haute ou plus basse.
          Après 5 essais tu peux révéler une case au hasard, après 7 afficher la description.
        </p>
      </>
    ),
    doku: (
      <>
        <p>
          Remplis les 9 cases en 10 essais. Chaque case attend une technique qui satisfait à la fois le
          critère de sa ligne et celui de sa colonne. Clique sur une case pour chercher, et surveille le
          nombre de réponses possibles affiché en haut de la recherche : c&apos;est l&apos;indice de
          difficulté de la case.
        </p>
        <p>
          Une technique ne peut servir qu&apos;une seule fois. Juste ou fausse, une proposition coûte un
          essai. À la fin de la partie, clique sur n&apos;importe quelle case pour voir toutes les
          réponses qui auraient marché.
        </p>
      </>
    ),
    common: (
      <>
        <p>
          <b>Les joueurs et les seconds joueurs</b> sont ceux que l&apos;on voit utiliser la technique
          dans l&apos;anime. Les combinaisons possibles uniquement dans les jeux ne sont pas comptées :
          sinon presque tous les personnages seraient utilisateurs de presque toutes les techniques.
        </p>
        <p>
          <b>Exclusif</b> qualifie une technique qui n&apos;est apparue que dans les jeux vidéos.  
        </p>
        <p>
          <b>Les données</b> ont été compilées à la main à partir du wiki Inazuma Eleven, du zukan
          officiel de Level-5 et du wiki Rose Griffon, puis corrigées une par une. Il reste forcément des
          erreurs : écris-moi à <a href="mailto:mremy.dev@gmail.com">mremy.dev@gmail.com</a> si tu en
          trouves une.
        </p>
      </>
    ),
  },
  en: {
    title: "How it works",
    close: "Close",
    dle: (
      <>
        <p>Find today&apos;s technique. Every guess compares ten criteria with the answer:</p>
        {legend([
          ["ok", "identical"],
          ["part", "partly right (several elements, several users…)"],
          ["no", "wrong"],
        ])}
        <p>
          An arrow next to a number means the answer is higher or lower. After 5 guesses you can reveal a
          random cell, after 7 you can show the description.
        </p>
      </>
    ),
    doku: (
      <>
        <p>
          Fill the 9 cells in 10 guesses. Each cell needs a technique matching both its row and its column
          criteria. Click a cell to search, and watch the number of possible answers shown above the
          search box: that is how hard the cell is.
        </p>
        <p>
          A technique can only be used once. Right or wrong, a guess always costs one try. Once the game
          is over, click any cell to see every answer that would have worked.
        </p>
      </>
    ),
    common: (
      <>
        <p>
          <b>Users and secondary users</b> are the characters seen performing the move in the anime.
          Combinations that are only possible in the games are not counted: otherwise almost every
          character would be a user of almost every technique.
        </p>
        <p>
          <b>Exclusive</b> qualifies an hissatsu that was only shown in the video games. 
        </p>
        <p>
          <b>The data</b> was compiled by hand from the Inazuma Eleven wiki, Level-5&apos;s official zukan
          and the Rose Griffon wiki, then corrected entry by entry. Mistakes are bound to remain: email me
          at <a href="mailto:mremy.dev@gmail.com">mremy.dev@gmail.com</a> if you spot one.
        </p>
      </>
    ),
  },
};

export default function Help({ lang, game }: { lang: Lang; game: "dle" | "doku" }) {
  const [open, setOpen] = useState(false);
  const t = TXT[lang === "fr" ? "fr" : "en"];
  return (
    <>
      <button className="help" aria-label={t.title} onClick={() => setOpen(true)}>
        ?
      </button>
      {open && (
        <div className="modal" onClick={() => setOpen(false)}>
          <div className="modal-box help-box" onClick={(e) => e.stopPropagation()}>
            <h2>{t.title}</h2>
            {t[game]}
            {t.common}
            <div className="row-btn">
              <button onClick={() => setOpen(false)}>{t.close}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
