# PROD-FIX-1: recitation fixes made in production

Made directly in production at Mohammed's request. Development: please fold these into the next delta's `index.html` (diff: `git show` on the `prod-fix-1` commit).

## Problems reported on iPad
1. Stuck at "downloading Tarteel model… 100%".
2. Recitation (سمّع) stops when the page changes.

## Changes (all in `public/mushaf/index.html`)

**Model loading**
- 100% is only the download. After it, the model is compiled and warmed up, which was silent and had no timeout. The worker now posts a `stage: "warm"` message and runs one dummy transcription before `ready`. The UI shows "أجهّز نموذج ترتيل..." instead of a frozen 100%.
- Watchdog (`tmKick` / `tmFail`): fails the load if the download makes no progress for 60 s, if compiling takes over 120 s, or if one transcription takes over 30 s. A failure terminates the worker and falls back to device recognition. The load is retried on the next سمّع, up to 3 tries per page load. `worker.onerror` is now handled too.
- While the model isn't ready, سمّع uses the device recognizer (Web Speech) right away and the model loads in the background. The status line shows both. The model is used from the next سمّع once it's ready.
- After the first successful load, `localStorage["mushaf2:tmOK"]` is set and the model preloads 2.5 s after app start.
- transformers.js is pinned to `@3.8.1` (it was `@3`).
- Mic capture uses the device's native sample rate and averages down to 16 kHz. Forcing `AudioContext({sampleRate:16000})` is unreliable with a live mic on iOS.

**Following the reciter across pages**
- `go()` (swipe, arrows, index) no longer stops recitation. It commits the current spread and moves the session to the new spread with `locating = true`.
- The hide toggle no longer stops recitation.
- `doRecite` aligns against the rest of the spread plus the next 40 words. If the reciter is already 2+ words into the next page, it advances.
- `finishSpread(consumed)`: words of the next page that arrive in the same phrase carry over. Before, they were dropped (`tokOff = allToks`). The end-of-spread advance waits until the last word is settled.
- New helper `moveRec(p, tokOff)` is shared by page turns and auto-advance.

## Tested (Playwright WebKit 18.2 + Chromium, desktop)
- Pages 1→2→3: the first words of page 3 in the same phrase are credited after the auto-advance.
- Manual `go()` / `step()` mid-recitation: recitation continues and matches the new page.
- Auto-locate from another page jumps after about 7 words, up to 17 on passages with repeated phrases.
- Model: load and warm-up about 15 s. 12 s of 2:255 (Alafasy) transcribed correctly in about 7.6 s on WASM.
- A stalled model load triggers the watchdog. The load fails cleanly and a retry is allowed.

Not tested on a real iPad: load time, memory, and Web Speech quality for Quran recitation.
