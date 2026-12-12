import asyncio
import json
import math
import os
import struct
import wave
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
VO_CLIPS_DIR = AUDIO_DIR / "clips"
SRC_DIR = ROOT / "src"

AUDIO_DIR.mkdir(parents=True, exist_ok=True)
VO_CLIPS_DIR.mkdir(parents=True, exist_ok=True)

FPS = 30
SAMPLE_RATE = 44100
TOTAL_SECONDS = 156
TOTAL_SAMPLES = TOTAL_SECONDS * SAMPLE_RATE

VOICE = "en-US-AndrewNeural"

# Exact timed voiceover lines (start_sec, max_dur_sec, text)
VO_SEGMENTS = [
    (
        "cover",
        0.5,
        7.0,
        "Loreweave. On-chain worldbuilding, quorum-locked Canon, and composable lore built natively on Gno.land.",
    ),
    (
        "overview",
        8.6,
        16.8,
        "Shared worlds and community lore usually live in fragile docs or Discord threads. One admin can rewrite history, nobody agrees on what is official, and external apps cannot query it. Loreweave fixes that by turning collaborative lore into permanent, verifiable state on Gno.land.",
    ),
    (
        "graph",
        26.6,
        26.8,
        "Open the Constellation to explore live on-chain worlds, from Aetheria to The Gnome Tavern. Six entity types—characters, places, events, items, concepts, and factions—connect through directed relations backed by deterministic AVL trees. Toggle Canon only, click Aria the Wanderer, and inspect every verified link in one hop.",
    ),
    (
        "create",
        54.6,
        28.8,
        "Anyone can publish a new character, place, or relation directly from Create Studio with Adena Wallet. New entries start as editable Drafts. As the community votes—upvote, downvote, or retract—scores update cleanly without double-counting. Once a draft hits world quorum and approval threshold, it locks into permanent Canon. Even the original creator can never rug-pull or rewrite it.",
    ),
    (
        "quests",
        84.6,
        28.8,
        "Canon is not just a badge—it is programmable truth. The Quest Board is a separate realm that imports Loreweave directly on-chain. Try posting a quest with an unverified draft hero, and the contract rejects it immediately. Switch to Canon hero Aria the Wanderer and Canon destination Whispering Woods—the interrealm check passes, and the quest goes live.",
    ),
    (
        "leaderboard",
        114.6,
        26.8,
        "Every contribution earns transparent Proof-of-Lore on the leaderboard—five points per entity, three per relation, fifteen for every Canon lock, and one for curation votes. And because Loreweave exposes deterministic JSON, Markdown, and one-hop context routes, AI agents and gnomcp tools can read official world truth without hallucinating.",
    ),
    (
        "outro",
        142.6,
        12.5,
        "Every world persistent. Every link deterministic. Every Canon entry locked on Gno.land. Try it live at bobo2005 dot github dot io slash loreweave. Loreweave—write, vote, lock.",
    ),
]

# Exact SFX cue list matching demo-video/src/timeline.ts
SFX_CUES = [
    (240, "whoosh"),
    (780, "whoosh"),
    (1620, "whoosh"),
    (2520, "whoosh"),
    (3420, "whoosh"),
    (3840, "whoosh"),
    (4260, "whoosh"),
    # Scene 2
    (780 + 135, "click"),
    (780 + 275, "click"),
    (780 + 390, "click"),
    (780 + 445, "click"),
    (780 + 545, "click"),
    (780 + 552, "chime"),
    # Scene 3
    (1620 + 95, "type"),
    (1620 + 115, "type"),
    (1620 + 135, "type"),
    (1620 + 155, "type"),
    (1620 + 175, "type"),
    (1620 + 245, "click"),
    (1620 + 270, "chime"),
    (1620 + 420, "click"),
    (1620 + 470, "click"),
    (1620 + 520, "click"),
    (1620 + 545, "lock"),
    (1620 + 700, "click"),
    (1620 + 720, "reject"),
    # Scene 4
    (2520 + 185, "click"),
    (2520 + 215, "reject"),
    (2520 + 415, "click"),
    (2520 + 470, "click"),
    (2520 + 515, "type"),
    (2520 + 535, "type"),
    (2520 + 555, "type"),
    (2520 + 605, "click"),
    (2520 + 640, "lock"),
    # Scene 5
    (3420 + 510, "click"),
    (3420 + 530, "chime"),
    # Scene 6
    (4260 + 30, "chime"),
]


async def generate_vo_clips():
    manifest = []
    for seg_id, start_sec, max_dur, text in VO_SEGMENTS:
        out_mp3 = VO_CLIPS_DIR / f"vo_{seg_id}.mp3"
        # Slightly brisk +4% rate keeps diction crisp and well inside every scene window
        communicate = edge_tts.Communicate(
            text=text,
            voice=VOICE,
            rate="+4%",
            boundary="WordBoundary",
        )
        words = []
        audio_chunks = bytearray()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_chunks.extend(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                offset_sec = chunk["offset"] / 10_000_000.0
                dur_sec = chunk["duration"] / 10_000_000.0
                words.append(
                    {
                        "word": chunk["text"],
                        "startFrame": int(round((start_sec + offset_sec) * FPS)),
                        "endFrame": int(round((start_sec + offset_sec + dur_sec) * FPS)),
                    }
                )
        out_mp3.write_bytes(bytes(audio_chunks))
        end_sec = (
            words[-1]["endFrame"] / FPS if words else start_sec + max_dur * 0.8
        )
        actual_dur = end_sec - start_sec
        print(
            f"[VO] {seg_id:12s} start={start_sec:5.1f}s dur={actual_dur:5.2f}s (max {max_dur:4.1f}s) words={len(words)}"
        )
        manifest.append(
            {
                "id": seg_id,
                "src": f"audio/clips/vo_{seg_id}.mp3",
                "startFrame": int(round(start_sec * FPS)),
                "durationSec": round(actual_dur, 3),
                "words": words,
            }
        )

    out_json = SRC_DIR / "vo_timings.json"
    out_json.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"[VO] Wrote word timings -> {out_json}")
    return manifest


def write_wav(path: Path, samples_l, samples_r):
    n = len(samples_l)
    buf = bytearray(n * 4)
    for i in range(n):
        l = max(-1.0, min(1.0, samples_l[i]))
        r = max(-1.0, min(1.0, samples_r[i]))
        struct.pack_into("<hh", buf, i * 4, int(l * 32767), int(r * 32767))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(buf)
    print(f"[WAV] Wrote {path} ({n / SAMPLE_RATE:.2f}s)")


def generate_soundtrack(vo_manifest):
    # Procedural 120 BPM warm minimal electronic pulse
    # Chord progression (4 bars = 8s cycle): Dm9 -> Bbmaj7 -> Fmaj7 -> Csus2
    chords = [
        [73.42, 146.83, 220.00, 261.63, 329.63],  # D2, D3, A3, C4, E4
        [58.27, 116.54, 174.61, 220.00, 293.66],  # Bb1, Bb2, F3, A3, D4
        [87.31, 174.61, 220.00, 261.63, 329.63],  # F2, F3, A3, C4, E4
        [65.41, 130.81, 196.00, 293.66, 329.63],  # C2, C3, G3, D4, E4
    ]
    arp_patterns = [
        [293.66, 329.63, 440.00, 523.25],
        [233.08, 293.66, 349.23, 440.00],
        [261.63, 329.63, 349.23, 523.25],
        [261.63, 293.66, 392.00, 523.25],
    ]

    # Build ducking envelope (lower during VO, swell on intro/outro & gaps)
    vo_windows = []
    for seg in vo_manifest:
        s0 = seg["startFrame"] / FPS
        s1 = s0 + seg["durationSec"]
        vo_windows.append((s0 - 0.15, s1 + 0.25))

    def duck_gain(t):
        # Slightly fuller during cover & outro
        base = 0.22 if (t < 8.0 or t > 142.0) else 0.15
        for s0, s1 in vo_windows:
            if s0 <= t <= s1:
                return 0.085
        return base

    # Fast deterministic PRNG for soft hi-hat texture
    rng = 1234567
    left = [0.0] * TOTAL_SAMPLES
    right = [0.0] * TOTAL_SAMPLES

    two_pi = 2.0 * math.pi
    beat_dur = 0.5  # 120 BPM
    bar_dur = 2.0
    sixteenth_dur = 0.125

    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE
        bar_idx = int(t // bar_dur)
        chord_idx = bar_idx % 4
        chord = chords[chord_idx]
        arp = arp_patterns[chord_idx]

        # 1. Warm sub-bass with gentle beat sidechain
        beat_phase = (t % beat_dur) / beat_dur
        sidechain = min(1.0, beat_phase * 4.0)
        bass = math.sin(two_pi * chord[0] * t) * 0.42 * sidechain

        # 2. Soft Rhodes-like pad (slow attack per bar)
        bar_phase = (t % bar_dur) / bar_dur
        pad_env = math.sin(math.pi * min(1.0, bar_phase * 0.95)) ** 0.5
        pad_l = (
            math.sin(two_pi * chord[1] * t) * 0.18
            + math.sin(two_pi * chord[2] * t) * 0.14
            + math.sin(two_pi * chord[3] * t) * 0.10
        ) * pad_env
        pad_r = (
            math.sin(two_pi * chord[1] * t + 0.3) * 0.18
            + math.sin(two_pi * chord[3] * t + 0.5) * 0.12
            + math.sin(two_pi * chord[4] * t + 0.2) * 0.09
        ) * pad_env

        # 3. Muted 8th-note pulse pluck
        eighth_idx = int(t // 0.25)
        eighth_t = t % 0.25
        pluck_freq = arp[eighth_idx % 4]
        pluck_env = math.exp(-eighth_t * 16.0) * (1.0 if (eighth_idx % 2 == 0) else 0.55)
        pluck = math.sin(two_pi * pluck_freq * t) * 0.12 * pluck_env

        # 4. Soft kick on beats 1 and 3 (t % 1.0)
        kick_t = t % 1.0
        kick = 0.0
        if kick_t < 0.14:
            k_freq = 110.0 * math.exp(-kick_t * 28.0) + 42.0
            kick = math.sin(two_pi * k_freq * kick_t) * math.exp(-kick_t * 24.0) * 0.36

        # 5. Subtle closed hi-hat on off-beats
        hat_t = (t + 0.25) % 0.5
        hat = 0.0
        if hat_t < 0.028:
            rng = (rng * 1103515245 + 12345) & 0x7FFFFFFF
            noise = (rng / 0x3FFFFFFF) - 1.0
            hat = noise * math.exp(-hat_t * 110.0) * 0.055

        # Master fade in/out
        fade = 1.0
        if t < 0.6:
            fade = t / 0.6
        elif t > TOTAL_SECONDS - 1.2:
            fade = max(0.0, (TOTAL_SECONDS - t) / 1.2)

        gain = duck_gain(t) * fade
        pan_p = 0.5 + 0.2 * math.sin(two_pi * 0.25 * t)
        left[i] = (bass + pad_l + pluck * pan_p + kick + hat * 0.8) * gain
        right[i] = (bass + pad_r + pluck * (1.0 - pan_p) + kick + hat * 1.1) * gain

    write_wav(AUDIO_DIR / "soundtrack.wav", left, right)


def generate_sfx():
    left = [0.0] * TOTAL_SAMPLES
    right = [0.0] * TOTAL_SAMPLES
    two_pi = 2.0 * math.pi
    rng = 9876543

    for frame, sfx_type in SFX_CUES:
        start_idx = int((frame / FPS) * SAMPLE_RATE)
        if sfx_type == "click":
            dur = int(0.045 * SAMPLE_RATE)
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                env = math.exp(-t * 140.0)
                val = (
                    math.sin(two_pi * 1250.0 * t) * 0.45
                    + math.sin(two_pi * 480.0 * t) * 0.35
                ) * env * 0.35
                left[idx] += val
                right[idx] += val
        elif sfx_type == "type":
            dur = int(0.025 * SAMPLE_RATE)
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                rng = (rng * 1103515245 + 12345) & 0x7FFFFFFF
                noise = (rng / 0x3FFFFFFF) - 1.0
                env = math.exp(-t * 200.0)
                val = (noise * 0.4 + math.sin(two_pi * 1800.0 * t) * 0.3) * env * 0.22
                left[idx] += val
                right[idx] += val
        elif sfx_type == "chime":
            dur = int(0.45 * SAMPLE_RATE)
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                env = math.exp(-t * 7.5)
                val = (
                    math.sin(two_pi * 587.33 * t) * 0.4
                    + math.sin(two_pi * 880.0 * t) * 0.35
                ) * env * 0.26
                left[idx] += val
                right[idx] += val
        elif sfx_type == "lock":
            # Warm triumphant major-9th gold-lock chord
            dur = int(0.75 * SAMPLE_RATE)
            freqs = [440.0, 554.37, 659.25, 880.0]
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                env = min(1.0, t / 0.015) * math.exp(-t * 4.5)
                val = sum(math.sin(two_pi * f * t) for f in freqs) * 0.14 * env * 0.32
                left[idx] += val
                right[idx] += val
        elif sfx_type == "reject":
            # Crisp double low buzz for on-chain revert
            dur = int(0.28 * SAMPLE_RATE)
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                pulse = 1.0 if (t < 0.10 or (0.14 <= t < 0.26)) else 0.0
                env = pulse * math.exp(-(t % 0.14) * 18.0)
                val = (
                    math.sin(two_pi * 165.0 * t) * 0.55
                    + math.sin(two_pi * 233.0 * t) * 0.35
                ) * env * 0.32
                left[idx] += val
                right[idx] += val
        elif sfx_type == "whoosh":
            dur = int(0.32 * SAMPLE_RATE)
            for k in range(dur):
                idx = start_idx + k
                if idx >= TOTAL_SAMPLES:
                    break
                t = k / SAMPLE_RATE
                rng = (rng * 1103515245 + 12345) & 0x7FFFFFFF
                noise = (rng / 0x3FFFFFFF) - 1.0
                env = math.sin(math.pi * (t / 0.32)) ** 1.5
                sweep = math.sin(two_pi * (180.0 + 420.0 * (t / 0.32)) * t)
                val = (noise * 0.25 + sweep * 0.22) * env * 0.16
                left[idx] += val
                right[idx] += val

    write_wav(AUDIO_DIR / "sfx.wav", left, right)


async def main():
    vo_manifest = await generate_vo_clips()
    generate_soundtrack(vo_manifest)
    generate_sfx()
    print("[DONE] All audio assets generated successfully.")


if __name__ == "__main__":
    asyncio.run(main())
