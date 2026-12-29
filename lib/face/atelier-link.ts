import { MEASUREMENT_LABELS } from "@/lib/face/face-analysis";
import { FACE_SHAPES } from "@/lib/configurator";

/**
 * Lien vers l'atelier Studio⁺ pour une demande client. N'emporte que la forme
 * du visage, les mesures connues et leur marque d'échelle, jamais l'identité. Les données sont dans le
 * fragment (#) : le navigateur ne les envoie pas au serveur.
 */
export function atelierUrl(faceShape: string | null, measurements: unknown): string | null {
  const src = (measurements ?? {}) as Record<string, unknown>;
  const mesures = Object.fromEntries(
    [...Object.keys(MEASUREMENT_LABELS), "echelle"]
      .filter((k) => typeof src[k] === "number")
      .map((k) => [k, src[k]])
  );
  // Sans écart pupillaire, l'atelier refuse le dossier.
  if (!(Number(mesures.pupillaryDistanceMm) > 0)) return null;
  const forme = FACE_SHAPES.find((s) => s.id === faceShape)?.id;
  return `https://additive-studio.vercel.app/#dossier=${encodeURIComponent(
    JSON.stringify({ faceShape: forme, measurements: mesures })
  )}`;
}
