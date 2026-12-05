# The world in one day — Saturday 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/tululo12/news-image-entry-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/tululo12/news-image-entry-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

A one-image morning newspaper for Saturday 5 December 2026: twenty verified
stories from Friday night and Saturday morning, led by Russia's ballistic
missile attack on Kyiv, with a Friday market ticker along the foot of the page.

The entry program is copy-only. It validates the bundled `entry.png`
(PNG signature, exactly 1024×1024, at most 1 MiB), writes it byte for byte
into the output directory, sets mode 0644 on the copy, and fails loudly if
the written file's size or SHA-256 digest differs from the source.

## Run locally

```sh
MAKEFUN_OUTPUT_DIR=/tmp/news-out node main.ts
```

This publishes `entry.png` into `/tmp/news-out` and prints its size and
SHA-256 digest. Without `MAKEFUN_OUTPUT_DIR`, the program writes to
`/output`, as the make.fun harness expects.

## License

MIT — see `LICENSE`.
