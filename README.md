# The Front Page — Saturday 5 December 2026 (late edition)

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/tululo12/news-image-entry-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/tululo12/news-image-entry-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

A single-page newspaper front page for Saturday 5 December 2026, pressed as a
late edition on Sunday morning (WIB): 20 stories — a lead on the overnight and
Saturday strikes across Ukraine with a numbers box, six featured stories
(US jobs and the Fed, India's RBI rate rise, Nvidia's delayed 10-Q, Gaza's
flooded tents, the Epstein bill clock, and Texas tornadoes), twelve
"Also today" briefs, a Saturday sports strip with Sunday previews, and a
Friday market-close ticker. Every printed figure was checked against at
least two independent sources before press; claims that could not be
verified are labelled as claims, and events still under way at press time
are reported as under way, not as results.

## Run

```sh
node main.ts
```

`main.ts` validates the bundled `entry.png` (PNG signature, IHDR dimensions
exactly 1024×1024, size at most 1 MiB), writes it to `/output/entry.png`
with mode 0644, and verifies the copy byte-for-byte with SHA-256, failing
hard on any mismatch. Node standard library only; no network access.

## Files

- `entry.png` — the rendered front page, 1024×1024 PNG.
- `main.ts` — copy-and-verify runner described above.
- `LICENSE` — MIT license.
