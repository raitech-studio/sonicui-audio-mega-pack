SonicUI Audio Mega Pack v1.0.0
RaiTech Digital Studio
========================================================================

CONTENTS
--------
  01-WAV-Studio-48kHz-24bit/   240 x 24-bit / 48 kHz / stereo PCM WAV
  02-Web-OGG/                  240 x OGG Vorbis (-q:a 5) web derivatives
  03-Code-SDK/                 sonic-manifest.json, useSonicUI.ts,
                               sonic-ui.js (React hook + vanilla ES module)
  README-LICENSE.txt           this file

CATEGORIES
----------
  01. Tactile Clicks & Taps (30 sounds, files in 01-Tactile-Clicks/)
  02. Switches, Toggles & Panels (30 sounds, files in 02-Switches-Toggles/)
  03. Notifications & Alerts (30 sounds, files in 03-Notifications/)
  04. Success & Completion (30 sounds, files in 04-Success/)
  05. Errors, Warnings & Undo (30 sounds, files in 05-Errors/)
  06. Transitions & Navigation (30 sounds, files in 06-Transitions/)
  07. AI, Tech & Data (30 sounds, files in 07-AI-Tech/)
  08. Game & Gamification (30 sounds, files in 08-Game/)

LICENCE
-------
Commercial and personal use, royalty free, worldwide, in perpetuity.
You may use these sounds in unlimited commercial and non-commercial
projects: apps, games, websites, video, podcasts, broadcasts, installers,
hardware products and client work. No attribution is required (credit to
RaiTech Digital Studio is appreciated but optional).

You may not resell, sublicense, redistribute or repackage the sound files
themselves -- alone, in a bundle, or as a competing sound library -- nor
upload them to stock/asset marketplaces. You may not claim authorship of
the recordings. Files delivered by this pack remain the property of
RaiTech Digital Studio; this licence grants usage rights only.

Sounds are delivered as-is, without warranty of any kind. RaiTech Digital Studio is not
liable for any claim or damage arising from their use.

All 240 sounds are procedurally synthesised, mastered to a -1.0 dBFS
true-peak ceiling with 3 ms anti-click micro fades and DC filtering. They
contain no sampled third-party material.

INTEGRATION - REACT / TYPESCRIPT
--------------------------------
  import { useSonicUI } from "./03-Code-SDK/useSonicUI";

  function Button() {
    const { play, preload, ready } = useSonicUI();
    // optional: preload(["01-001", "04-018"]) for latency-free playback
    return (
      <button onClick={() => play("01-001", { volume: 0.6 })}>
        {ready ? "Tap" : "Loading"}
      </button>
    );
  }

INTEGRATION - VANILLA JS / ANY FRAMEWORK
----------------------------------------
  import { SonicUI } from "./03-Code-SDK/sonic-ui.js";

  const sonic = new SonicUI({ preload: ["03-012"] });
  await sonic.play("03-012", { volume: 0.8, pan: 0.2 });

Both SDKs fetch sonic-manifest.json once, cache decoded AudioBuffers and route
playback through a single master gain, so setMuted(true) silences
everything. The OGG files sit one directory above the SDK folder; copy the
whole dist tree into your static assets and, if you relocate it, pass
baseUrl (e.g. new SonicUI({ baseUrl: "/sounds/" })).

Browsers only start audio after a user gesture - construct the SDK or call
play() from a click / tap / keydown handler.

FILE NAMING
-----------
  <category>-<sound>-<slug>.ogg   e.g. 02-009-magnet-snap-light.ogg
Manifest ids are stable ("02-009"): use them in code, never the slug.

Generated 2026-12-04T06:36:46Z - 240 sounds, 8 categories.
