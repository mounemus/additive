import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRANCH_STYLES, FACE_SHAPES_MOD, modulairModelUrl } from "@/lib/modulair";

describe("modulairModelUrl", () => {
  it("donne un GLB existant pour chaque forme × chaque style de branches", () => {
    for (const f of FACE_SHAPES_MOD) {
      for (const b of BRANCH_STYLES) {
        const url = modulairModelUrl({ faceShape: f.id, branchStyle: b.id });
        expect(url).toMatch(/^\/models\/modulair\/modulair_[a-z_]+\.glb$/);
        expect(existsSync(join(process.cwd(), "public", url!))).toBe(true);
      }
    }
  });

  it("renvoie null pour un style de branches inconnu", () => {
    // @ts-expect-error valeur hors catalogue
    expect(modulairModelUrl({ faceShape: "ronde", branchStyle: "inconnu" })).toBeNull();
  });
});
