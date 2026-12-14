import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ELEMENTS, GAMES, TYPES, critTest, type Grid, type Hissatsu } from "@/lib/data";

const read = <T,>(f: string): T =>
  JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), "utf8"));

const list = read<Hissatsu[]>("hissatsus.json");
const grids = read<Grid[]>("grilles.json");

describe("hissatsus.json", () => {
  it("n'a aucun nom en double", () => {
    const names = list.map((h) => h.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("n'utilise que des types, éléments et jeux connus", () => {
    for (const h of list) {
      expect(TYPES, h.name).toContain(h.type);
      expect(GAMES, h.name).toContain(h.debut);
      for (const e of h.element.split(" ")) expect(ELEMENTS, h.name).toContain(e);
    }
  });

  it("a un nom anglais partout, puisque c'est le repli des autres langues", () => {
    for (const h of list) expect(h.names.en, h.name).toBeTruthy();
  });
});

describe("grilles.json", () => {
  it("ne livre que des grilles entièrement jouables", () => {
    // index par critère : sinon ce test ferait des millions d'appels à critTest
    const hit = new Map<string, Set<number>>();
    for (const c of new Set(grids.flatMap((g) => [...g.rows, ...g.cols]))) {
      hit.set(c, new Set(list.flatMap((h, i) => (critTest(h, c) ? [i] : []))));
    }
    for (const g of grids) {
      for (const r of g.rows) {
        for (const c of g.cols) {
          const col = hit.get(c)!;
          const n = [...hit.get(r)!].filter((i) => col.has(i)).length;
          expect(n, `case ${r} × ${c}`).toBeGreaterThan(0);
        }
      }
    }
  });
});