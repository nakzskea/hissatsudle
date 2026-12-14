import { describe, expect, it } from "vitest";
import {
  compare, critTest, dailyIndex, desc, fold, label, mask, searchText, shareDaily,
  type Cell, type Hissatsu,
} from "@/lib/data";

const make = (over: Partial<Hissatsu> = {}): Hissatsu => ({
  name: "Tsumuji no Yaiba",
  names: { fr: "Lame du Tourbillon", en: "Whirlwind Blade" },
  type: "Shoot",
  element: "Wind",
  users: 1,
  debut: "IE",
  tp: 40,
  characteristic: null,
  exclusive: false,
  image: "",
  user: ["Mark Evans"],
  user2: null,
  description: { fr: "desc fr", en: "desc en" },
  teams: ["Raimon"],
  ...over,
});

// compare() renvoie une union : ce raccourci évite d'écrire un narrowing par cellule
type Loose = { state: string; arrow?: string; unit?: string; text?: string };
const at = (cs: Cell[], i: number) => cs[i] as unknown as Loose;

describe("fold", () => {
  it("retire accents et casse", () => {
    expect(fold("Éclair Pourfendeur")).toBe("eclair pourfendeur");
  });
});

describe("label / desc", () => {
  it("affiche le romaji en japonais", () => {
    expect(label(make(), "jp")).toBe("Tsumuji no Yaiba");
  });
  it("retombe sur l'anglais quand la langue manque", () => {
    expect(label(make({ names: { en: "Whirlwind Blade" } }), "fr")).toBe("Whirlwind Blade");
    expect(desc(make({ description: { en: "only en" } }), "fr")).toBe("only en");
  });
});

describe("searchText", () => {
  it("indexe le romaji, les joueurs et les alias d'équipe", () => {
    const s = searchText(make(), { Raimon: { fr: "Raimon", alias: ["Collège Raimon"] } });
    expect(s).toContain("tsumuji no yaiba"); // régression : le romaji était introuvable
    expect(s).toContain("mark evans");
    expect(s).toContain("college raimon");
  });
});

describe("mask", () => {
  it("masque les mots proches du nom, garde les autres", () => {
    const h = make({ name: "Fire Tornado", names: { fr: "Tornade de Feu", en: "Fire Tornado" } });
    expect(mask("Une tornade dévastatrice", h)).toBe("Une ??? dévastatrice");
  });
});

describe("compare", () => {
  it("met tout au vert pour la bonne réponse", () => {
    const h = make();
    expect(compare(h, h, "fr").every((c) => c.state === "ok")).toBe(true);
  });

  it("passe en orange quand un seul élément correspond", () => {
    const cs = compare(make({ element: "Fire Wind" }), make({ element: "Wind" }), "fr");
    expect(at(cs, 1).state).toBe("part");
  });

  it("orange quand le joueur est secondaire chez la cible", () => {
    const g = make({ user: ["Erik Eagle"] });
    const target = make({ user: ["Mark Evans"], user2: ["Erik Eagle"] });
    expect(at(compare(g, target, "fr"), 4).state).toBe("part");
  });

  it("orange dans l'autre sens aussi", () => {
    const g = make({ user: ["Jude Sharp"], user2: ["Mark Evans"] });
    const target = make({ user: ["Mark Evans"], user2: ["Axel Blaze"] });
    expect(at(compare(g, target, "fr"), 5).state).toBe("part");
  });

  it.each([
    ["Backwater Raimon", "Raimon"],
    ["Tactical Royal", "Royal Academy"],
    ["Raimon Kings", "Raimon"],
    ["Revolutionary Raimon", "Raimon"],
    ["Zeus (Ares)", "Zeus"],
  ])("%s vaut %s", (a, b) => {
    expect(at(compare(make({ teams: [a] }), make({ teams: [b] }), "fr"), 6).state).toBe("ok");
  });

  it("ne confond pas Royal Academy Redux avec Royal Academy", () => {
    const cs = compare(make({ teams: ["Royal Academy Redux"] }), make({ teams: ["Royal Academy"] }), "fr");
    expect(at(cs, 6).state).toBe("no");
  });

  it("oriente la flèche vers la bonne valeur", () => {
    expect(at(compare(make({ tp: 30 }), make({ tp: 50 }), "fr"), 9).arrow).toBe("↑");
    expect(at(compare(make({ tp: 70 }), make({ tp: 50 }), "fr"), 9).arrow).toBe("↓");
    expect(at(compare(make({ debut: "IE" }), make({ debut: "GO" }), "fr"), 8).arrow).toBe("↑");
  });

  it("n'affiche ni valeur ni flèche quand le coût est inconnu", () => {
    const cs = compare(make({ tp: null }), make({ tp: 50 }), "fr");
    expect(at(cs, 9).text).toBe("—");
    expect(at(cs, 9).arrow).toBeUndefined();
  });

  it("compte Victory Road en Tension", () => {
    expect(at(compare(make({ debut: "VR" }), make({ debut: "VR" }), "fr"), 9).unit).toBe("t");
    expect(at(compare(make(), make(), "fr"), 9).unit).toBe("pt");
  });
});

describe("critTest", () => {
  const h = make({
    debut: "GO", element: "Fire Wind", characteristic: ["Long"],
    user: ["Mark Evans"], user2: ["Axel Blaze"], users: 3, exclusive: true,
  });

  it("reconnaît les critères simples", () => {
    expect(critTest(h, "game:GO")).toBe(true);
    expect(critTest(h, "type:Shoot")).toBe(true);
    expect(critTest(h, "element:Wind")).toBe(true);
    expect(critTest(h, "element:Void")).toBe(false);
    expect(critTest(h, "char:Long")).toBe(true);
    expect(critTest(h, "team:Raimon")).toBe(true);
  });

  it("accepte les utilisateurs secondaires", () => {
    expect(critTest(h, "user:Axel Blaze")).toBe(true);
  });

  it("traite players:3 comme « 3 ou plus »", () => {
    expect(critTest(make({ users: 4 }), "players:3")).toBe(true);
    expect(critTest(make({ users: 2 }), "players:3")).toBe(false);
    expect(critTest(make({ users: 2 }), "players:2")).toBe(true);
  });

  it("gère l'exclusivité", () => {
    expect(critTest(h, "exclusive:yes")).toBe(true);
    expect(critTest(make({ exclusive: false }), "exclusive:yes")).toBe(false);
  });
});

describe("dailyIndex", () => {
  it("donne le même résultat dans la journée et reste dans les bornes", () => {
    expect(dailyIndex(879, "daily")).toBe(dailyIndex(879, "daily"));
    const i = dailyIndex(879, "daily");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(i).toBeLessThan(879);
  });
});

describe("shareDaily", () => {
  it("accorde le pluriel et porte le lien du site", () => {
    expect(shareDaily("fr", "daily", 1, "🟩")).toContain("1 essai !");
    expect(shareDaily("fr", "daily", 3, "🟩")).toContain("3 essais");
    expect(shareDaily("en", "daily", 1, "🟩")).toContain("1 guess");
    expect(shareDaily("en", "daily", 3, "🟩")).toContain("3 guesses");
    expect(shareDaily("fr", "daily", 2, "🟩")).toContain("https://hissatsudle.fr");
  });
});