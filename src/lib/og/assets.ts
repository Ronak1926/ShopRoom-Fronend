import { readFile } from "node:fs/promises";
import path from "node:path";

type OgFont = { name: string; data: Buffer; weight: 500 | 800; style: "normal" };

let fonts: Promise<OgFont[]> | undefined;
let logo: Promise<string> | undefined;

/**
 * Manrope, the app's own face, in the two weights the share images use. next/og draws text
 * with whatever fonts it is handed and falls back to a single regular weight otherwise, so
 * bold type needs the files. WOFF is supported; WOFF2 is not.
 */
export function loadOgFonts(): Promise<OgFont[]> {
  fonts ??= Promise.all(
    ([500, 800] as const).map(async (weight) => ({
      name: "Manrope",
      data: await readFile(path.join(process.cwd(), "src", "lib", "og", "fonts", `manrope-latin-${weight}-normal.woff`)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

/** The app icon as a data URI, which is how next/og takes a local image. */
export function loadBrandLogo(): Promise<string> {
  logo ??= readFile(path.join(process.cwd(), "public", "CounterCircleIcon.png")).then(
    (file) => `data:image/png;base64,${file.toString("base64")}`,
  );
  return logo;
}
