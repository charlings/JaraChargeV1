import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import sharp from "sharp";
import { isPrivateAddress } from "./private-address";

const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 10_000;
const MIN_EDGE = 800;

async function assertPublic(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Only http and https links.");
  // Local testing only: lets an import read photos from a server on this machine.
  if (process.env.IMPORT_ALLOW_PRIVATE_URLS === "1") return;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.length === 0 || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new Error("That link points to a private address.");
  }
}

/** Download with a time limit, a size limit and a check on every redirect. */
async function download(link: string): Promise<Buffer> {
  let url = new URL(link);
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: "image/*" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (!res.ok) throw new Error(`The link answered ${res.status}.`);
    const type = res.headers.get("content-type") ?? "";
    if (!type.startsWith("image/")) throw new Error("That link isn't an image.");
    if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES)
      throw new Error("The photo is over 5 MB.");

    const reader = res.body?.getReader();
    if (!reader) throw new Error("Empty response.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        throw new Error("The photo is over 5 MB.");
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks);
  }
  throw new Error("Too many redirects.");
}

/** Fetch a photo from a link and turn it into a sharp WebP, at most 1600 px on its long side. */
export async function fetchAsWebp(link: string): Promise<Buffer> {
  let input: Buffer;
  try {
    input = await download(link);
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") throw new Error("The link took over 10 seconds.");
    if (e instanceof TypeError) throw new Error("Couldn't reach that link.");
    throw e;
  }
  const image = sharp(input, { limitInputPixels: 50_000_000 }).rotate();
  const meta = await image.metadata().catch(() => null);
  if (!meta?.width || !meta.height) throw new Error("That file isn't a photo we can read.");
  const longest = Math.max(meta.width, meta.height);
  if (longest < MIN_EDGE) throw new Error(`Too small (${meta.width}×${meta.height}). Use at least 800 px.`);
  return image
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer();
}
