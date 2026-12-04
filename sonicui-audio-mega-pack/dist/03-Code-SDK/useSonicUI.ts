/**
 * SonicUI Audio Mega Pack v1.0.0 - React + TypeScript hook.
 * RaiTech Digital Studio - royalty-free commercial licence.
 *
 * Zero runtime dependencies beyond React itself: one AudioContext, a decoded
 * AudioBuffer cache and a single master gain shared by every sound.
 *
 *   const { play, preload, ready } = useSonicUI();
 *   <button onClick={() => play("01-001", { volume: 0.6 })}>Tap</button>
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Strict identifier union for the 240 sounds in this pack. */
export type SonicSoundId =
  | "01-001" | "01-002" | "01-003" | "01-004" | "01-005" | "01-006" | "01-007" | "01-008"
  | "01-009" | "01-010" | "01-011" | "01-012" | "01-013" | "01-014" | "01-015" | "01-016"
  | "01-017" | "01-018" | "01-019" | "01-020" | "01-021" | "01-022" | "01-023" | "01-024"
  | "01-025" | "01-026" | "01-027" | "01-028" | "01-029" | "01-030" | "02-001" | "02-002"
  | "02-003" | "02-004" | "02-005" | "02-006" | "02-007" | "02-008" | "02-009" | "02-010"
  | "02-011" | "02-012" | "02-013" | "02-014" | "02-015" | "02-016" | "02-017" | "02-018"
  | "02-019" | "02-020" | "02-021" | "02-022" | "02-023" | "02-024" | "02-025" | "02-026"
  | "02-027" | "02-028" | "02-029" | "02-030" | "03-001" | "03-002" | "03-003" | "03-004"
  | "03-005" | "03-006" | "03-007" | "03-008" | "03-009" | "03-010" | "03-011" | "03-012"
  | "03-013" | "03-014" | "03-015" | "03-016" | "03-017" | "03-018" | "03-019" | "03-020"
  | "03-021" | "03-022" | "03-023" | "03-024" | "03-025" | "03-026" | "03-027" | "03-028"
  | "03-029" | "03-030" | "04-001" | "04-002" | "04-003" | "04-004" | "04-005" | "04-006"
  | "04-007" | "04-008" | "04-009" | "04-010" | "04-011" | "04-012" | "04-013" | "04-014"
  | "04-015" | "04-016" | "04-017" | "04-018" | "04-019" | "04-020" | "04-021" | "04-022"
  | "04-023" | "04-024" | "04-025" | "04-026" | "04-027" | "04-028" | "04-029" | "04-030"
  | "05-001" | "05-002" | "05-003" | "05-004" | "05-005" | "05-006" | "05-007" | "05-008"
  | "05-009" | "05-010" | "05-011" | "05-012" | "05-013" | "05-014" | "05-015" | "05-016"
  | "05-017" | "05-018" | "05-019" | "05-020" | "05-021" | "05-022" | "05-023" | "05-024"
  | "05-025" | "05-026" | "05-027" | "05-028" | "05-029" | "05-030" | "06-001" | "06-002"
  | "06-003" | "06-004" | "06-005" | "06-006" | "06-007" | "06-008" | "06-009" | "06-010"
  | "06-011" | "06-012" | "06-013" | "06-014" | "06-015" | "06-016" | "06-017" | "06-018"
  | "06-019" | "06-020" | "06-021" | "06-022" | "06-023" | "06-024" | "06-025" | "06-026"
  | "06-027" | "06-028" | "06-029" | "06-030" | "07-001" | "07-002" | "07-003" | "07-004"
  | "07-005" | "07-006" | "07-007" | "07-008" | "07-009" | "07-010" | "07-011" | "07-012"
  | "07-013" | "07-014" | "07-015" | "07-016" | "07-017" | "07-018" | "07-019" | "07-020"
  | "07-021" | "07-022" | "07-023" | "07-024" | "07-025" | "07-026" | "07-027" | "07-028"
  | "07-029" | "07-030" | "08-001" | "08-002" | "08-003" | "08-004" | "08-005" | "08-006"
  | "08-007" | "08-008" | "08-009" | "08-010" | "08-011" | "08-012" | "08-013" | "08-014"
  | "08-015" | "08-016" | "08-017" | "08-018" | "08-019" | "08-020" | "08-021" | "08-022"
  | "08-023" | "08-024" | "08-025" | "08-026" | "08-027" | "08-028" | "08-029" | "08-030";

export interface SonicSound {
  id: SonicSoundId;
  slug: string;
  name: string;
  category: string;
  folder: string;
  /** Path relative to the dist root (studio 24-bit WAV). */
  wavPath: string;
  /** Path relative to the dist root (web OGG Vorbis). */
  oggPath: string;
  durationMs: number;
  peakDb: number;
  tags: string[];
}

export interface SonicFormat {
  studio: { container: string; sampleRate: number; bitDepth: number; channels: number };
  web: { container: string; quality: string; sampleRate: number; channels: number };
  peakDb: number;
}

export interface SonicCategoryInfo {
  index: number;
  title: string;
  folder: string;
  count: number;
}

export interface SonicManifest {
  pack: string;
  version: string;
  vendor: string;
  generated: string;
  format: SonicFormat;
  count: number;
  categories: SonicCategoryInfo[];
  sounds: SonicSound[];
}

export interface PlayOptions {
  /** Channel gain, 0..1 (default 1). */
  volume?: number;
  /** Playback rate, 1 = original (default 1). */
  rate?: number;
  /** Stereo position, -1 left .. 1 right. */
  pan?: number;
  /** Loop until stopped (default false). */
  loop?: boolean;
  /** Start offset in seconds from now (default 0). */
  delay?: number;
}

export interface SonicUIOptions {
  /** Defaults to "./sonic-manifest.json". */
  manifestUrl?: string;
  /** Root the manifest paths resolve against; defaults to one level above
   *  the manifest (the dist root). */
  baseUrl?: string;
  /** Ids fetched straight after the manifest loads. */
  preload?: SonicSoundId[];
  /** Master volume, 0..1 (default 1). */
  volume?: number;
  /** Start muted (default false). */
  muted?: boolean;
}

export interface SonicUIHandle {
  manifest: SonicManifest | null;
  ready: boolean;
  muted: boolean;
  load: () => Promise<SonicManifest>;
  play: (id: SonicSoundId, options?: PlayOptions) => Promise<void>;
  preload: (ids: SonicSoundId[]) => Promise<void>;
  stopAll: () => void;
  setMuted: (value: boolean) => void;
  setVolume: (value: number) => void;
}

const DEFAULT_MANIFEST_URL = "./sonic-manifest.json";

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function clampPan(value: number): number {
  return Math.min(1, Math.max(-1, value));
}

function urlDir(url: string): string {
  const cut = url.lastIndexOf("/");
  return cut >= 0 ? url.slice(0, cut + 1) : url;
}

function resolveUrl(path: string, base: string): string {
  if (typeof window === "undefined") return path;
  try {
    return new URL(path, base).href;
  } catch {
    return path;
  }
}

function ensureDir(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}

export function useSonicUI(options: SonicUIOptions = {}): SonicUIHandle {
  const [manifest, setManifest] = useState<SonicManifest | null>(null);
  const [ready, setReady] = useState<boolean>(false);
  const [muted, setMutedState] = useState<boolean>(options.muted === true);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const cacheRef = useRef<Map<SonicSoundId, Promise<AudioBuffer>>>(new Map());
  const indexRef = useRef<Map<SonicSoundId, SonicSound> | null>(null);
  const liveRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const baseRef = useRef<string | null>(null);
  const volumeRef = useRef<number>(clamp01(options.volume ?? 1));
  const mutedRef = useRef<boolean>(options.muted === true);
  const manifestUrlRef = useRef<string>(options.manifestUrl ?? DEFAULT_MANIFEST_URL);
  const preloadRef = useRef<SonicSoundId[]>(options.preload ?? []);
  const baseUrlRef = useRef<string | null>(options.baseUrl ?? null);

  const applyGain = useCallback(() => {
    const master = masterRef.current;
    if (master) master.gain.value = mutedRef.current ? 0 : volumeRef.current;
  }, []);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const legacy = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = legacy.AudioContext ?? legacy.webkitAudioContext;
      if (!Ctor) return null;
      const ctx = new Ctor({ latencyHint: "interactive" });
      const master = ctx.createGain();
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
      applyGain();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }, [applyGain]);

  const load = useCallback(async (): Promise<SonicManifest> => {
    if (manifest) return manifest;
    const pageBase = typeof document === "undefined"
      ? manifestUrlRef.current
      : document.baseURI;
    const url = resolveUrl(manifestUrlRef.current, pageBase);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`SonicUI: manifest ${url} returned HTTP ${response.status}`);
    }
    const data = (await response.json()) as SonicManifest;
    const distRoot = urlDir(urlDir(url));
    baseRef.current = baseUrlRef.current
      ? ensureDir(resolveUrl(baseUrlRef.current, url))
      : distRoot;
    indexRef.current = new Map<SonicSoundId, SonicSound>(
      data.sounds.map((sound): [SonicSoundId, SonicSound] => [sound.id, sound]));
    setManifest(data);
    setReady(true);
    return data;
  }, [manifest]);

  const getBuffer = useCallback(
    async (id: SonicSoundId): Promise<AudioBuffer> => {
      const cached = cacheRef.current.get(id);
      if (cached) return cached;
      const pending = (async (): Promise<AudioBuffer> => {
        const ctx = ensureContext();
        if (!ctx) throw new Error("SonicUI: the Web Audio API is unavailable");
        const data = await load();
        const sound = indexRef.current?.get(id)
          ?? data.sounds.find((item) => item.id === id);
        if (!sound) throw new Error(`SonicUI: unknown sound id "${id}"`);
        const base = baseRef.current ?? "./";
        const response = await fetch(resolveUrl(sound.oggPath, base));
        if (!response.ok) {
          throw new Error(
            `SonicUI: ${sound.slug} returned HTTP ${response.status}`);
        }
        return ctx.decodeAudioData(await response.arrayBuffer());
      })();
      cacheRef.current.set(id, pending);
      pending.catch(() => {
        cacheRef.current.delete(id);
      });
      return pending;
    },
    [ensureContext, load]);

  const play = useCallback(
    async (id: SonicSoundId, options: PlayOptions = {}): Promise<void> => {
      const ctx = ensureContext();
      if (!ctx) return;
      let buffer: AudioBuffer;
      try {
        buffer = await getBuffer(id);
      } catch (error) {
        console.warn("[SonicUI]", error);
        return;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = options.loop === true;
      source.playbackRate.value = Math.max(0.05, options.rate ?? 1);

      const gain = ctx.createGain();
      gain.gain.value = clamp01(options.volume ?? 1);
      let tail: AudioNode = gain;
      if (options.pan !== undefined) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = clampPan(options.pan);
        gain.connect(panner);
        tail = panner;
      }
      source.connect(gain);
      tail.connect(masterRef.current ?? ctx.destination);

      liveRef.current.add(source);
      source.onended = () => {
        liveRef.current.delete(source);
        source.disconnect();
        gain.disconnect();
        tail.disconnect();
      };
      source.start(ctx.currentTime + Math.max(0, options.delay ?? 0));
    },
    [ensureContext, getBuffer]);

  const preload = useCallback(
    async (ids: SonicSoundId[]): Promise<void> => {
      await Promise.all(ids.map((id) => getBuffer(id).catch(() => null)));
    },
    [getBuffer]);

  const stopAll = useCallback(() => {
    liveRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* already finished */
      }
    });
    liveRef.current.clear();
  }, []);

  const setMuted = useCallback((value: boolean) => {
    mutedRef.current = value;
    setMutedState(value);
    applyGain();
  }, [applyGain]);

  const setVolume = useCallback((value: number) => {
    volumeRef.current = clamp01(value);
    applyGain();
  }, [applyGain]);

  useEffect(() => {
    if (!ready) return;
    const warm = preloadRef.current;
    preloadRef.current = [];
    if (warm.length) void preload(warm);
  }, [ready, preload]);

  useEffect(() => () => {
    liveRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* already finished */
      }
    });
    liveRef.current.clear();
    cacheRef.current.clear();
    const ctx = ctxRef.current;
    ctxRef.current = null;
    masterRef.current = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }, []);

  return useMemo<SonicUIHandle>(() => ({
    manifest, ready, muted, load, play, preload, stopAll, setMuted, setVolume,
  }), [manifest, ready, muted, load, play, preload, stopAll, setMuted,
      setVolume]);
}

