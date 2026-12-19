// Google Fonts loader for next/og (Satori) images.

type Weight = 400 | 600 | 900;
export type OgFont = { name: string; data: ArrayBuffer; weight: Weight; style: "normal" };

async function loadFont(family: string, weight: Weight): Promise<OgFont> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`;
  // An old Safari User-Agent makes Google Fonts serve TrueType, which Satori can render.
  const css = await fetch(cssUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
    },
  }).then((r) => r.text());
  const m = /src:\s*url\(([^)]+)\)/.exec(css);
  if (!m) throw new Error("font url not found");
  const data = await fetch(m[1]).then((r) => r.arrayBuffer());
  return { name: family, data, weight, style: "normal" };
}

// Module-level caches so fonts are fetched once per warm instance.
const cache = new Map<string, Promise<OgFont[]>>();

/** Loads the given fonts; resolves to undefined (Satori's default font) if any fail. */
export async function getFonts(specs: [family: string, weight: Weight][]): Promise<OgFont[] | undefined> {
  const key = specs.map(([f, w]) => `${f}:${w}`).join("|");
  let p = cache.get(key);
  if (!p) {
    p = Promise.all(specs.map(([f, w]) => loadFont(f, w))).catch(() => []);
    cache.set(key, p);
  }
  const fonts = await p;
  return fonts.length ? fonts : undefined;
}
