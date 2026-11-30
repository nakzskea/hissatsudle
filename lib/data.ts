// Types, chargement des JSON et helpers partagés par le jeu et la liste.
export type Hissatsu = {
  name: string;
  names: Record<string, string>;
  type: string;
  element: string; // un ou plusieurs éléments séparés par un espace
  users: number;
  debut: string;
  tp: number | null;
  characteristic: string[] | null;
  exclusive: boolean;
  image: string;
  user: string[];
  user2: string[] | null;
  description: Record<string, string>;
  teams: string[];
};

export type Char = { sprite: string; teams?: string[] };
export type TeamFr = string | { fr?: string; alias?: string[] };
export type Data = {
  list: Hissatsu[];
  chars: Record<string, Char>;
  emblems: Record<string, string>;
  teamsFr: Record<string, TeamFr>;
  icons: Record<string, Record<string, string>>;
};

export type Lang = "fr" | "en" | "jp";
export const LANGS: Record<Lang, string> = { fr: "FR", en: "EN", jp: "JP" };
export const GAMES = ["IE", "IE2", "IE3", "GO", "CS", "GX", "VR"];
export const TYPES = ["Shoot", "Dribble", "Block", "Catch"];
export const ELEMENTS = ["Fire", "Wind", "Forest", "Mountain", "Void"];

const FR: Record<string, string> = {
  Shoot: "Tir", Dribble: "Dribble", Block: "Défense", Catch: "Arrêt",
  Fire: "Feu", Wind: "Air", Forest: "Bois", Mountain: "Montagne", Void: "Néant",
  cBlock: "Blocage", Long: "Longue distance", Punch: "Poing", Counter: "Contre", Chain: "Enchaînement",
  none: "Aucune", noTeam: "Pas d'équipe", noUser: "Aucun", search: "Nom de la technique, du joueur ou de l'équipe",
  searchAll: "Rechercher une technique, un joueur, une équipe", guess: "Deviner", replay: "Rejouer",
  share: "Partager", copied: "Copié ✓", techniques: "Techniques", game: "Jeu", daily: "Daily", dailyAnime: "Daily anime", endless: "Infini",
  try: "essai", tries: "essais", reveal: "Révéler une case", description: "Description",
  hideDescription: "Masquer la description", hints: "Indices", noUser2: "Pas de second utilisateur",
  gamesPicker: "Jeux inclus dans le tirage et la recherche :", found: "Trouvé en",
  p1: "1 joueur", p2: "2 joueurs", p3: "3+ joueurs", excl: "Exclusif jeu", notExcl: "Vu dans l'anime", grid: "Grille", triesLeft: "essais restants", searchTech: "Nom de la technique", gridWin: "Grille completée !", gridOver: "Game over",
  answers: "réponses possibles",
};
const EN: Record<string, string> = {
  Shoot: "Shoot", Dribble: "Dribble", Block: "Block", Catch: "Catch",
  Fire: "Fire", Wind: "Wind", Forest: "Forest", Mountain: "Mountain", Void: "Void",
  cBlock: "Block", Long: "Long shot", Punch: "Punch", Counter: "Counter", Chain: "Chain",
  none: "None", noTeam: "No team", noUser: "None", search: "Hissatsu, player or team name",
  searchAll: "Search a technique, a player, a team", guess: "Guess", replay: "Play again",
  share: "Share", copied: "Copied ✓", techniques: "Techniques", game: "Game", daily: "Daily", dailyAnime: "Daily anime", endless: "Endless",
  try: "try", tries: "tries", reveal: "Reveal a cell", description: "Description",
  hideDescription: "Hide description", hints: "Hints", noUser2: "No second user",
  gamesPicker: "Games included in the draw and the search:", found: "Found in",
  p1: "1 user", p2: "2 users", p3: "3+ users", excl: "Game only", notExcl: "Seen in anime", grid: "Grid", triesLeft: "tries left", searchTech: "Hissatsu name", gridWin: "Completed grid!", gridOver: "Game over", 
  answers: "possible answers", 
};
const LABELS: Record<Lang, Record<string, string>> = { fr: FR, en: EN, jp: EN };

export const t = (lang: Lang, key: string) => LABELS[lang][key] ?? key;
export const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export const COLUMNS: Record<Lang, string[]> = {
  fr: ["Technique", "Type", "Élément", "Carac.", "Utilisateurs", "Joueurs", "2nds", "Équipe", "Exclusif", "Jeu", "PT"],
  en: ["Technique", "Type", "Element", "Trait", "Users", "Players", "2nd", "Team", "Game only", "Game", "TP"],
  jp: ["Technique", "Type", "Element", "Trait", "Users", "Players", "2nd", "Team", "Game only", "Game", "TP"],
};

// Dans l'iframe Discord, les domaines externes doivent passer par les mappings du proxy
const inDiscord = () => typeof window !== "undefined" && location.hostname.endsWith("discordsays.com");
const viaProxy = (text: string) =>
  inDiscord()
    ? text
        .replaceAll("https://static.wikia.nocookie.net", "/wikia")
        .replaceAll("https://dxi4wb638ujep.cloudfront.net", "/cdn")
        .replaceAll("https://encrypted-tbn0.gstatic.com", "/gstatic")
    : text;

export async function loadData(): Promise<Data> {
  const files = ["hissatsus.json", "zukan.json", "emblemes.json", "equipes_fr.json", "icones.json", "persos_extra.json"];
  const [list, zukan, emblems, teamsFr, icons, extra] = (await Promise.all(
    files.map((f) =>
      fetch(`/data/${f}`)
        .then((r) => (r.ok ? r.text() : "{}"))
        .then((t) => JSON.parse(viaProxy(t)))
    )
  )) as [Hissatsu[], Record<string, Char>, Record<string, string>, Record<string, TeamFr>,
    Data["icons"], Record<string, Char>];
  return { list, chars: { ...zukan, ...extra }, emblems, teamsFr, icons };
}

export const label = (h: Hissatsu, lang: Lang) => (lang === "jp" ? h.name : h.names[lang]) || h.names.en;
export const desc = (h: Hissatsu, lang: Lang) => h.description[lang] || h.description.en;

// Masque dans la description les mots qui trahissent le nom de la technique
export function mask(text: string, h: Hissatsu) {
  const keys = [h.name, ...Object.values(h.names)]
    .flatMap((n) => fold(n).split(/[^\p{L}\p{N}]+/u))
    .filter((w) => w.length >= 4);
  return text.replace(/\p{L}[\p{L}\p{N}'’-]*/gu, (w) => {
    const f = fold(w);
    if (f.length < 4) return w;
    return keys.some((k) => f.startsWith(k.slice(0, 5)) || k.startsWith(f.slice(0, 5))) ? "???" : w;
  });
}

export function teamName(n: string, lang: Lang, teamsFr: Data["teamsFr"]) {
  const e = teamsFr[n];
  if (lang !== "fr" || !e) return n;
  return (typeof e === "string" ? e : e.fr) || n;
}
const teamWords = (n: string, teamsFr: Data["teamsFr"]) => {
  const e = teamsFr[n];
  return typeof e === "string" ? [n, e] : [n, e?.fr ?? "", ...(e?.alias ?? [])];
};
// Recherche : tous les noms de la technique, ses joueurs, ses équipes (EN, FR, alias)
export const searchText = (h: Hissatsu, teamsFr: Data["teamsFr"]) =>
  fold([h.name, ...Object.values(h.names), ...h.user, ...(h.user2 ?? []), ...h.teams.flatMap((n) => teamWords(n, teamsFr))].join(" "));

// En français, la variante "_fr" de l'icône est utilisée si le fichier existe
export function iconSrc(icons: Data["icons"], field: string, value: string, lang: Lang) {
  const src = icons[field]?.[value];
  if (!src) return null;
  return { src: lang === "fr" ? src.replace(/(\.\w+)$/, "_fr$1") : src, fallback: src };
}

// --- comparaison d'un essai avec la cible ---------------------------------
export type CellState = "ok" | "part" | "no";
export type Cell =
  | { kind: "icons"; field: string; values: string[]; labels: string[]; state: CellState; fallback?: string; arrow?: string }
  | { kind: "sprites"; names: string[]; state: CellState }
  | { kind: "emblems"; names: string[]; state: CellState }
  | { kind: "text"; text: string; state: CellState; arrow?: string; big?: boolean; unit?: "pt" | "t" };

// Familles d'équipes : Revolutionary Raimon, Raimon Kings, Zeus (Ares) et Inazuma National War God valent
// leur équipe d'origine ; Royal Academy Redux reste distincte.
// Déclinaisons dont le nom ne dit pas de quelle équipe elles viennent
const ALIAS: Record<string, string> = { "Backwater Raimon": "Raimon", "Tactical Royal": "Royal Academy" };

const family = (n: string) => {
  const base = n.replace(/\s*\([^)]*\)/g, "").replace(/^Revolutionary /i, "").replace(/ (Kings|War God)$/i, "").trim();
  return ALIAS[base] ?? base;
};

function overlap(a: string[], b: string[]): CellState {
  const shared = a.filter((x) => b.includes(x)).length;
  return a.length === shared && b.length === shared ? "ok" : shared ? "part" : "no";
}
const num = (a: number | null, b: number | null, text?: string): Cell => ({
  kind: "text",
  text: text ?? (a === null ? "—" : String(a)),
  state: a === b ? "ok" : "no",
  arrow: a === null || b === null || a === b ? undefined : a < b ? "↑" : "↓",
});

export function compare(g: Hissatsu, target: Hissatsu, lang: Lang): Cell[] {
  const els = (h: Hissatsu) => h.element.split(" ");
  const u2 = (h: Hissatsu) => h.user2 ?? [];
  const chars = (h: Hissatsu) => h.characteristic ?? [];
  // Un joueur présent dans l'autre colonne de la cible vaut un demi-point : orange, pas gris
  const sprites = (mine: string[], theirs: string[], cross: string[]): Cell => {
    const state = overlap(mine, theirs);
    return { kind: "sprites", names: mine, state: state === "no" && mine.some((n) => cross.includes(n)) ? "part" : state };
  };
  return [
    { kind: "icons", field: "type", values: [g.type], labels: [t(lang, g.type)], state: g.type === target.type ? "ok" : "no" },
    { kind: "icons", field: "element", values: els(g), labels: els(g).map((e) => t(lang, e)), state: overlap(els(g), els(target)) },
    { kind: "icons", field: "characteristic", values: chars(g), labels: chars(g).map((c) => t(lang, c === "Block" ? "cBlock" : c)),
      state: overlap(chars(g), chars(target)), fallback: t(lang, "none") },
    num(g.users, target.users),
    sprites(g.user, target.user, u2(target)),
    sprites(u2(g), u2(target), target.user),
    { kind: "emblems", names: g.teams, state: overlap(g.teams.map(family), target.teams.map(family)) },
    { kind: "text", text: g.exclusive ? "✔" : "✘", state: g.exclusive === target.exclusive ? "ok" : "no", big: true },
    { ...(num(GAMES.indexOf(g.debut), GAMES.indexOf(target.debut)) as { arrow?: string; state: CellState }),
      kind: "icons", field: "game", values: [g.debut], labels: [g.debut] } as Cell,
    // Victory Road compte en Tension (T), les autres jeux en PT
    { ...num(g.tp, target.tp), unit: g.debut === "VR" ? "t" : "pt" } as Cell,
  ];
}

export const EMOJI: Record<CellState, string> = { ok: "🟩", part: "🟧", no: "🟥" };

export type Grid = { rows: string[]; cols: string[] };

export const today = () => new Date().toLocaleDateString("fr-CA");

// Même tirage pour tout le monde : hash de la date, avec un grain propre à chaque mode
export function dailyIndex(len: number, salt: string) {
  let hash = 0;
  for (const c of today() + salt) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return hash % len;
}

// Miroir TS des tests de grilles.py
export function critTest(h: Hissatsu, crit: string) {
  const i = crit.indexOf(":");
  const [fam, v] = [crit.slice(0, i), crit.slice(i + 1)];
  if (fam === "game") return h.debut === v;
  if (fam === "type") return h.type === v;
  if (fam === "element") return h.element.split(" ").includes(v);
  if (fam === "char") return (h.characteristic ?? []).includes(v);
  if (fam === "team") return h.teams.includes(v);
  if (fam === "user") return [...h.user, ...(h.user2 ?? [])].includes(v);
  if (fam === "players") return v === "3" ? h.users >= 3 : h.users === Number(v);
  return h.exclusive === (v === "yes");
}

export const SITE = "https://hissatsudle.fr";

const plural = (lang: Lang, n: number) =>
  lang === "fr" ? `${n} essai${n > 1 ? "s" : ""}` : `${n} ${n > 1 ? "guesses" : "guess"}`;

export function shareDaily(lang: Lang, mode: string, tries: number, grid: string) {
  const m = t(lang, mode === "anime" ? "dailyAnime" : mode);
  const line = lang === "fr" ? `Trouvé en ${plural(lang, tries)} !` : `Found in ${plural(lang, tries)}!`;
  return `HissatsuDle ${m} — ${today()}\n${line}\n${grid}\n${SITE}`;
}

export function shareGrid(lang: Lang, filled: number, tries: number, art: string) {
  const line = lang === "fr" ? `${filled}/9 en ${plural(lang, tries)}` : `${filled}/9 in ${plural(lang, tries)}`;
  return `HissatsuDoku — ${today()}\n${line}\n${art}\n${SITE}`;
}