# SparkUp static site

This folder is the deployable GitHub Pages version of SparkUp. It is a dependency-free static site: upload the **contents** of this folder to the repository root, or rename this folder to `docs` and publish from `/docs` in the selected branch.

It uses only relative asset paths (`./styles.css`, `./app.js`), so it works from a repository subpath and from a custom domain. Navigation uses URL hashes (`#/`, `#/select-passion`, `#/challenge`, `#/download`), which avoids server-side route rewrites.

## Static conversion notes

- Expo Router / React Native screens were recreated with semantic HTML, CSS and browser JavaScript.
- `AsyncStorage` completion data is now stored only in the visitor's browser under `sparkup_completed_days`.
- The original Express/PostgreSQL health-check service is not used by SparkUp and is intentionally excluded: GitHub Pages cannot host a running server or database.
- Ambient sounds retain the original public SoundJay audio URLs. If a browser or that provider blocks playback, the UI remains usable and shows the selected sound as paused.
- No API keys, credentials, or build-time secrets are required.
