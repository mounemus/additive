import { describe, it, expect } from "vitest";
import { averageMeasurements, chasseRecommendation, measureFace, type Landmark } from "@/lib/face/face-analysis";
import { atelierUrl } from "@/lib/face/atelier-link";

describe("measureFace — étalon de l'iris", () => {
  // Iris de rayon 20 px (diamètre 40), centres écartés de 200 px, image 1000 × 1000.
  const lm: Landmark[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  const iris = (i: number, cx: number) =>
    [[0, 0], [20, 0], [0, -20], [-20, 0], [0, 20]].forEach(([dx, dy], k) => {
      lm[i + k] = { x: (cx + dx) / 1000, y: (400 + dy) / 1000 };
    });
  iris(468, 400);
  iris(473, 600);

  it("compte 40 px pour 11,7 mm (le centre n'entre pas dans le rayon)", () => {
    // 200 px × 11,7 / 40 = 58,5 mm ; 73,1 mm avec l'ancien calcul (diamètre 32).
    expect(measureFace(lm, 1000, 1000)?.pupillaryDistanceMm).toBe(58.5);
  });

  it("marque l'échelle, et la moyenne du scan la conserve", () => {
    const m = measureFace(lm, 1000, 1000)!;
    expect(averageMeasurements([m, m, m])?.echelle).toBe(2);
  });
});

describe("chasseRecommendation — pont", () => {
  it("seuils 12,8 et 15,2 mm", () => {
    const pont = (mm: number) =>
      chasseRecommendation({ ...measureFace(Array.from({ length: 478 }, (_, i) => ({ x: i / 478, y: i / 478 })), 100, 100)!, noseBridgeMm: mm }).bridge;
    expect([12.7, 12.8, 15.1, 15.2].map((v) => pont(v).split(" ")[1])).toEqual(["étroit", "standard", "standard", "large"]);
  });
});

describe("atelierUrl", () => {
  it("ne transmet que la forme et les mesures connues", () => {
    const url = atelierUrl("ovale", { pupillaryDistanceMm: 63, noseBridgeMm: 15.2, echelle: 2, "a@b.ca": 1, faceWidthMm: "x" })!;
    const [base, json] = url.split("#dossier=");
    expect(base).toBe("https://additive-studio.vercel.app/");
    expect(JSON.parse(decodeURIComponent(json))).toEqual({
      faceShape: "ovale",
      measurements: { pupillaryDistanceMm: 63, noseBridgeMm: 15.2, echelle: 2 },
    });
  });

  it("pas de lien sans écart pupillaire", () => {
    expect(atelierUrl("rond", null)).toBeNull();
    expect(atelierUrl("rond", { faceWidthMm: 130 })).toBeNull();
  });
});
