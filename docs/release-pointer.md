# Release pointer

Webflow loads one stable URL per page. That file (the pointer) holds the pinned commit SHA and loads everything else from immutable `@<sha>` URLs, so a release is atomic: entry and chunks always come from the same commit.

| Branch | Pointer files | Used by |
|---|---|---|
| `staging` | `tf-home.js`, `tf-site.js` | the staging Webflow site |
| `release` | `tf-home.js`, `tf-site.js` | the client's live copy |

Both are orphan branches that hold only those two files. `tf-home.js` loads `careers.js` and `home3d.js` (and, when `window.tfGate` exists, adds the modulepreload links for three and the lazy chunks). `tf-site.js` loads `careers.js` only.

## Head snippets (set once, never edit again)

Keep the existing preconnect and importmap exactly as they are. The pointer must come after the importmap, because the pointer's `import()` calls resolve bare `three` through it.

Home, replacing the inline preload script and both pinned scripts:

```html
<script type="module" async src="https://cdn.jsdelivr.net/gh/devinscottfountain/terrafirma-site@staging/tf-home.js"></script>
```

Every other page with the 3D footer, replacing the pinned `careers.js` script:

```html
<script type="module" async src="https://cdn.jsdelivr.net/gh/devinscottfountain/terrafirma-site@staging/tf-site.js"></script>
```

On the client's live copy use `@release` instead of `@staging`.

The `window.tfGate` setup script stays where it is, before the pointer.

## Release

1. Build and commit `dist/`, then push that commit to GitHub (jsDelivr reads GitHub, so the SHA must exist there).
2. `npm run release -- staging` (uses the HEAD short SHA) or `npm run release -- release <sha>`.
   - Add `--dry` to print the pointer text without committing.
   - The script checks `dist/home3d.js` and `dist/careers.js` exist at that commit, computes the preload chunk list (lazy `solutions-*`, `film-*`, `mount-*` plus the static import closure), and commits to the branch with git plumbing. It never switches your checkout and never pushes.
3. Push: `git push origin staging` (or `release`).
4. Purge both pointers (see below):
   - `https://purge.jsdelivr.net/gh/devinscottfountain/terrafirma-site@<branch>/tf-home.js`
   - `https://purge.jsdelivr.net/gh/devinscottfountain/terrafirma-site@<branch>/tf-site.js`

## Roll back

Re-run with the old SHA: `npm run release -- release <old-sha>`, push, purge. It adds a normal commit, so history keeps both. The commit message records the previous SHA.

## Cache facts

Checked against jsDelivr's own pages on 2026-11-30. The documentation site renders its Caching and Purge sections with JavaScript, so the figures below come from jsDelivr's README and maintainer replies in its issue tracker, not from the rendered docs pages.

- **Branch URLs at the CDN: 12 hours.** The README lists branches at 12 hours and exact versions or commit hashes as effectively permanent, with 1 year headers. [jsdelivr/jsdelivr README](https://github.com/jsdelivr/jsdelivr)
- **Branch URLs in the browser: 7 days is likely.** A maintainer states the CDN refreshes within 12 hours and browser caching is 7 days, matching `s-maxage=43200` and `max-age=604800` ([issue 18647](https://github.com/jsdelivr/jsdelivr/issues/18647)). That thread is about version aliases; the same header pair appears in a report about branch behavior ([issue 18376](https://github.com/jsdelivr/jsdelivr/issues/18376)). No jsDelivr page states the browser figure for branch URLs specifically.
- **Pinned `@<sha>` URLs:** cached for 1 year, so they never go stale and never need a purge.
- **Purge:** the endpoint updates exactly the URL you send, one file per request, and is effective everywhere as soon as it answers ([issue 18124](https://github.com/jsdelivr/jsdelivr/issues/18124)). The purge tool page describes it as clearing CDN caches only ([jsDelivr purge tool](https://www.jsdelivr.com/tools/purge)). Reports of repeated purges suggest a per-URL rate limit (roughly 3 to 4 an hour in issue 18376), unconfirmed.
- **Purge on branch URLs is not confirmed by the docs.** The README and a maintainer reply in issue 18376 say purge works for releases, not branches. Many projects call `purge.jsdelivr.net/gh/<owner>/<repo>@<branch>/<file>` from CI anyway. Test it once on `@staging` (fetch the pointer, release, purge, fetch again) before relying on it for `@release`.

What this means:

- A purge clears the CDN only. Browsers that already hold the pointer keep it until its max-age ends, possibly up to 7 days. Visitors with no cached copy get the new pointer right after the purge. Without a purge, new visitors can wait up to 12 hours.
- Only the pointer lags. Every file it points to is immutable, so a visitor never gets a mix of old entry and new chunks.
- For an urgent fix on `@release`, plan for returning visitors to see the old build until their browser copy expires. The only hard override is a different pointer URL (for example a query string, untested against jsDelivr) set once in the Webflow head.
