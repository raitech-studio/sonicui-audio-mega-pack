/**
 * SonicUI Audio Mega Pack v1.0.0 - vanilla ES module player.
 * RaiTech Digital Studio - royalty-free commercial licence.
 *
 * Zero dependencies, works in any modern browser or bundler:
 *
 *   import { SonicUI } from "./sonic-ui.js";
 *   const sonic = new SonicUI({ preload: ["01-001"] });
 *   button.addEventListener("click", () => sonic.play("01-001"));
 */
/**
 * Every sound id shipped in this pack (01-001 .. 08-030), in manifest order.
 * Handy for runtime validation, typed dropdowns and autocomplete.
 */
export const SOUND_IDS = Object.freeze([
  "01-001", "01-002", "01-003", "01-004", "01-005", "01-006", "01-007", "01-008",
  "01-009", "01-010", "01-011", "01-012", "01-013", "01-014", "01-015", "01-016",
  "01-017", "01-018", "01-019", "01-020", "01-021", "01-022", "01-023", "01-024",
  "01-025", "01-026", "01-027", "01-028", "01-029", "01-030", "02-001", "02-002",
  "02-003", "02-004", "02-005", "02-006", "02-007", "02-008", "02-009", "02-010",
  "02-011", "02-012", "02-013", "02-014", "02-015", "02-016", "02-017", "02-018",
  "02-019", "02-020", "02-021", "02-022", "02-023", "02-024", "02-025", "02-026",
  "02-027", "02-028", "02-029", "02-030", "03-001", "03-002", "03-003", "03-004",
  "03-005", "03-006", "03-007", "03-008", "03-009", "03-010", "03-011", "03-012",
  "03-013", "03-014", "03-015", "03-016", "03-017", "03-018", "03-019", "03-020",
  "03-021", "03-022", "03-023", "03-024", "03-025", "03-026", "03-027", "03-028",
  "03-029", "03-030", "04-001", "04-002", "04-003", "04-004", "04-005", "04-006",
  "04-007", "04-008", "04-009", "04-010", "04-011", "04-012", "04-013", "04-014",
  "04-015", "04-016", "04-017", "04-018", "04-019", "04-020", "04-021", "04-022",
  "04-023", "04-024", "04-025", "04-026", "04-027", "04-028", "04-029", "04-030",
  "05-001", "05-002", "05-003", "05-004", "05-005", "05-006", "05-007", "05-008",
  "05-009", "05-010", "05-011", "05-012", "05-013", "05-014", "05-015", "05-016",
  "05-017", "05-018", "05-019", "05-020", "05-021", "05-022", "05-023", "05-024",
  "05-025", "05-026", "05-027", "05-028", "05-029", "05-030", "06-001", "06-002",
  "06-003", "06-004", "06-005", "06-006", "06-007", "06-008", "06-009", "06-010",
  "06-011", "06-012", "06-013", "06-014", "06-015", "06-016", "06-017", "06-018",
  "06-019", "06-020", "06-021", "06-022", "06-023", "06-024", "06-025", "06-026",
  "06-027", "06-028", "06-029", "06-030", "07-001", "07-002", "07-003", "07-004",
  "07-005", "07-006", "07-007", "07-008", "07-009", "07-010", "07-011", "07-012",
  "07-013", "07-014", "07-015", "07-016", "07-017", "07-018", "07-019", "07-020",
  "07-021", "07-022", "07-023", "07-024", "07-025", "07-026", "07-027", "07-028",
  "07-029", "07-030", "08-001", "08-002", "08-003", "08-004", "08-005", "08-006",
  "08-007", "08-008", "08-009", "08-010", "08-011", "08-012", "08-013", "08-014",
  "08-015", "08-016", "08-017", "08-018", "08-019", "08-020", "08-021", "08-022",
  "08-023", "08-024", "08-025", "08-026", "08-027", "08-028", "08-029", "08-030",
]);

const DEFAULT_MANIFEST_URL = "./sonic-manifest.json";

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function clampPan(value) {
  return Math.min(1, Math.max(-1, value));
}

function urlDir(url) {
  const cut = url.lastIndexOf("/");
  return cut >= 0 ? url.slice(0, cut + 1) : url;
}

function ensureDir(url) {
  return url.endsWith("/") ? url : `${url}/`;
}

function resolveUrl(path, base) {
  if (typeof window === "undefined") return path;
  try {
    return new URL(path, base).href;
  } catch {
    return path;
  }
}

export class SonicUI {
  constructor(options = {}) {
    this.version = "1.0.0";
    this.manifest = null;
    this.ready = false;
    this.muted = options.muted === true;
    this._manifestUrl = options.manifestUrl ?? DEFAULT_MANIFEST_URL;
    this._baseUrl = options.baseUrl ?? null;
    this._warm = Array.isArray(options.preload) ? options.preload.slice() : [];
    this._volume = clamp01(options.volume ?? 1);
    this._ctx = null;
    this._master = null;
    this._base = null;
    this._cache = new Map();
    this._index = new Map();
    this._live = new Set();
  }

  /** All 240 manifest entries (empty before load()). */
  get sounds() {
    return this.manifest ? this.manifest.sounds : [];
  }

  has(id) {
    return this._index.has(id);
  }

  _applyGain() {
    if (this._master) this._master.gain.value = this.muted ? 0 : this._volume;
  }

  _context() {
    if (typeof window === "undefined") return null;
    if (!this._ctx) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      this._ctx = new Ctor({ latencyHint: "interactive" });
      this._master = this._ctx.createGain();
      this._master.connect(this._ctx.destination);
      this._applyGain();
    }
    if (this._ctx.state === "suspended") void this._ctx.resume();
    return this._ctx;
  }

  async load() {
    if (this.manifest) return this.manifest;
    const pageBase = typeof document === "undefined"
      ? this._manifestUrl
      : document.baseURI;
    const url = resolveUrl(this._manifestUrl, pageBase);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`SonicUI: manifest ${url} returned HTTP ${response.status}`);
    }
    const data = await response.json();
    this._base = this._baseUrl
      ? ensureDir(resolveUrl(this._baseUrl, url))
      : urlDir(urlDir(url));
    this._index = new Map(data.sounds.map((sound) => [sound.id, sound]));
    this.manifest = data;
    this.ready = true;
    const warm = this._warm;
    this._warm = [];
    if (warm.length) void this.preload(warm);
    return data;
  }

  /** Create the AudioContext and fetch the manifest in one call. */
  async init() {
    this._context();
    await this.load();
    return this;
  }

  async _buffer(id) {
    const cached = this._cache.get(id);
    if (cached) return cached;
    const pending = (async () => {
      const ctx = this._context();
      if (!ctx) throw new Error("SonicUI: the Web Audio API is unavailable");
      const data = await this.load();
      const sound = this._index.get(id)
        ?? data.sounds.find((item) => item.id === id);
      if (!sound) throw new Error(`SonicUI: unknown sound id "${id}"`);
      const response = await fetch(resolveUrl(sound.oggPath, this._base ?? "./"));
      if (!response.ok) {
        throw new Error(`SonicUI: ${sound.slug} returned HTTP ${response.status}`);
      }
      return ctx.decodeAudioData(await response.arrayBuffer());
    })();
    this._cache.set(id, pending);
    pending.catch(() => this._cache.delete(id));
    return pending;
  }

  /**
   * Play one sound.
   * @param {string} id manifest id, e.g. "01-001"
   * @param {{volume?: number, rate?: number, pan?: number, loop?: boolean,
   *          delay?: number}} [options]
   * @returns {Promise<{source: AudioBufferSourceNode, stop: () => void} | null>}
   */
  async play(id, options = {}) {
    const ctx = this._context();
    if (!ctx) return null;
    let buffer;
    try {
      buffer = await this._buffer(id);
    } catch (error) {
      console.warn("[SonicUI]", error);
      return null;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = options.loop === true;
    source.playbackRate.value = Math.max(0.05, options.rate ?? 1);

    const gain = ctx.createGain();
    gain.gain.value = clamp01(options.volume ?? 1);
    let tail = gain;
    if (options.pan !== undefined && typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clampPan(options.pan);
      gain.connect(panner);
      tail = panner;
    }
    source.connect(gain);
    tail.connect(this._master ?? ctx.destination);

    this._live.add(source);
    source.addEventListener("ended", () => {
      this._live.delete(source);
      source.disconnect();
      gain.disconnect();
      tail.disconnect();
    });
    source.start(ctx.currentTime + Math.max(0, options.delay ?? 0));
    return {
      source,
      stop: () => {
        try {
          source.stop();
        } catch {
          /* already finished */
        }
      },
    };
  }

  /** Fetch + decode without playing (safe to call before a gesture). */
  async preload(ids) {
    await Promise.all(ids.map((id) => this._buffer(id).catch(() => null)));
  }

  stopAll() {
    this._live.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* already finished */
      }
    });
    this._live.clear();
  }

  setMuted(value) {
    this.muted = Boolean(value);
    this._applyGain();
  }

  setVolume(value) {
    this._volume = clamp01(value);
    this._applyGain();
  }

  dispose() {
    this.stopAll();
    this._cache.clear();
    const ctx = this._ctx;
    this._ctx = null;
    this._master = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }
}

export default SonicUI;
