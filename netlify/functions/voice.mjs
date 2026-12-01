// Voice notes. Employees record on their terminal; the audio is kept here (not inside the big state file).
//   POST /api/voice  (raw audio body, headers x-mime, x-dur)   -> { id }
//   GET  /api/voice?id=<id>                                     -> the audio. Supports byte ranges (206), which iPhones need.
//   GET  /api/voice?id=<id>&info=1                              -> { mime, size, dur, at } (no audio)
//   PUT  /api/voice?id=<id>  (WAV body)                         -> build 117: replaces an OLD note (WebM / MP4 from before
//        build 117) with its WAV copy so every phone can play it. Only once per note, only with a real WAV file of the
//        same length, and the original is kept as voice-orig:<id>.
import { randomBytes } from "node:crypto";
import { db, json } from "./_store.mjs";
export const config = { path: "/api/voice" };
const MAX = Math.floor(5.5 * 1024 * 1024);   // 3 minutes as WAV is about 4.5 MB
const OKMIME = /^audio\/(webm|ogg|mp4|mpeg|aac|x-m4a|wav|x-wav|wave)(;.*)?$/i;
const okId = (x) => typeof x === "string" && /^[a-z0-9]{10,40}$/.test(x);
const isWav = (b) => b.length > 44 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WAVE";
// What the file really is, from its first bytes (the label sent with it can be wrong)
const sniff = (b, fallback) =>
  b.length >= 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WAVE" ? "audio/wav"
  : b.length >= 8 && b.toString("latin1", 4, 8) === "ftyp" ? "audio/mp4"
  : b.length >= 4 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 ? "audio/webm"
  : b.length >= 4 && b.toString("latin1", 0, 4) === "OggS" ? "audio/ogg"
  : String(fallback || "audio/webm").split(";")[0].trim().toLowerCase();
// Length of a WAV file in seconds (-1 when it is not a usable WAV)
const wavSecs = (b) => {
  let off = 12, rate = 0, block = 0;
  while (off + 8 <= b.length) {
    const id = b.toString("latin1", off, off + 4), size = b.readUInt32LE(off + 4);
    if (id === "fmt " && off + 24 <= b.length) { rate = b.readUInt32LE(off + 12); block = b.readUInt16LE(off + 20); }
    if (id === "data") { const data = Math.min(size, b.length - off - 8); return rate && block && data > 0 ? data / (rate * block) : -1; }
    off += 8 + size + (size & 1);
  }
  return -1;
};
const headOf = (r) => { try { return Buffer.from(String(r.b64 || "").slice(0, 24), "base64"); } catch { return Buffer.alloc(0); } };
const AUDIO_HEADERS = { "Cache-Control": "private, no-cache", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" };

export default async (req) => {
  const s = db(), u = new URL(req.url);
  try {
    if (req.method === "GET" || req.method === "HEAD") {
      const id = u.searchParams.get("id");
      if (!okId(id)) return json({ error: "bad id" }, 400);
      const r = await s.get("voice:" + id, { type: "json" });
      if (!r || !r.b64) return json({ error: "not found" }, 404);
      const buf = Buffer.from(r.b64, "base64"), size = buf.length, mime = sniff(buf, r.mime);
      if (u.searchParams.get("info")) return json({ mime, size, dur: Number(r.dur) || 0, at: r.at || null, converted: !!r.convertedAt });
      const h = { ...AUDIO_HEADERS, "Content-Type": mime };
      const m = /^bytes=(\d*)-(\d*)$/i.exec(String(req.headers.get("range") || "").trim());
      if (m && size && (m[1] !== "" || m[2] !== "")) {
        let a, z;
        if (m[1] === "") { a = Math.max(0, size - Number(m[2])); z = size - 1; }       // "bytes=-500": the last 500 bytes
        else { a = Number(m[1]); z = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
        if (!(a >= 0) || a >= size || a > z) return new Response(null, { status: 416, headers: { ...h, "Content-Range": "bytes */" + size } });
        const part = buf.subarray(a, z + 1);
        return new Response(req.method === "HEAD" ? null : part, { status: 206, headers: { ...h, "Content-Range": "bytes " + a + "-" + z + "/" + size } });
      }
      return new Response(req.method === "HEAD" ? null : buf, { status: 200, headers: h });
    }
    if (req.method === "POST") {
      const label = String(req.headers.get("x-mime") || "audio/webm").slice(0, 60);
      if (!OKMIME.test(label)) return json({ error: "not an audio file" }, 400);
      const buf = Buffer.from(await req.arrayBuffer());
      if (!buf.length) return json({ error: "empty recording" }, 400);
      if (buf.length > MAX) return json({ error: "recording too long" }, 413);
      const mime = sniff(buf, label);
      if (mime === "audio/wav" && wavSecs(buf) <= 0) return json({ error: "damaged recording" }, 400);
      const id = Date.now().toString(36) + randomBytes(8).toString("hex");
      await s.setJSON("voice:" + id, { mime, dur: Math.min(3600, Number(req.headers.get("x-dur")) || 0), at: new Date().toISOString(), b64: buf.toString("base64") });
      return json({ ok: true, id });
    }
    if (req.method === "PUT") {
      const id = u.searchParams.get("id");
      if (!okId(id)) return json({ error: "bad id" }, 400);
      const r = await s.get("voice:" + id, { type: "json" });
      if (!r || !r.b64) return json({ error: "not found" }, 404);
      if (sniff(headOf(r), r.mime) === "audio/wav") return json({ ok: true, already: true }, 409);   // already plays everywhere
      const buf = Buffer.from(await req.arrayBuffer());
      if (!isWav(buf) || buf.length > MAX) return json({ error: "not a WAV file" }, 400);
      const secs = wavSecs(buf), dur = Number(r.dur) || 0;
      if (!(secs > 0) || (dur > 0 && Math.abs(secs - dur) > Math.max(4, dur * 0.35))) return json({ error: "length does not match the original" }, 400);
      await s.setJSON("voice-orig:" + id, r);                                                            // keep the original
      await s.setJSON("voice:" + id, { ...r, mime: "audio/wav", origMime: r.mime || null, convertedAt: new Date().toISOString(), b64: buf.toString("base64") });
      return json({ ok: true });
    }
    return json({ error: "method" }, 405);
  } catch (e) { return json({ error: String(e && e.message || e) }, 500); }
};
