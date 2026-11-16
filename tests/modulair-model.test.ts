import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRANCH_STYLES, FACE_SHAPES_MOD, modulairModelUrl } from "@/lib/modulair";

describe("modulairModelUrl", () => {
  it("donne un GLB existant pour chaque forme CAO × chaque style de branches", () => {
    for (const f of ["ronde", "ovale", "carree", "rectangulaire", "papillon"] as const) {
      for (const b of BRANCH_STYLES) {
        const url = modulairModelUrl({ faceShape: f, branchStyle: b.id });
        expect(url).toMatch(/^\/models\/modulair\/modulair_[a-z_]+\.glb$/);
        expect(existsSync(join(process.cwd(), "public", url!))).toBe(true);
      }
    }
  });

  it("renvoie null pour les formes sans modèle CAO (repli aperçu 2D)", () => {
    const sansCao = FACE_SHAPES_MOD.map((f) => f.id).filter(
      (id) => !["ronde", "ovale", "carree", "rectangulaire", "papillon"].includes(id)
    );
    expect(sansCao.length).toBeGreaterThan(0);
    for (const f of sansCao) expect(modulairModelUrl({ faceShape: f, branchStyle: "minimaliste" })).toBeNull();
  });
});
