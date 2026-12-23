# shorepop.com

Website of Shorepop: Tide Lasso, a one-thumb boat arcade game by Dizzywalk Records LLC. The game is
on Google Play. In the App Store it replaces the older puzzle game with version 1.5.0.

Static Next.js export (`output: 'export'`), published from `out/` by a Render static site. No
server code, no analytics, no forms. The gold button leads to Google Play.

## Pages

| Route      | Purpose                                                                     |
| ---------- | --------------------------------------------------------------------------- |
| `/`        | A film of real play, the loop, the dangers, the boss, the harbor            |
| `/privacy` | Privacy policy (the URL both app stores and the game point at)              |
| `/support` | Contact, answers, and `#delete-account`, which the game and Google Play use |
| `/press`   | Facts, icon, logo, key art, screens, contact                                |

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # writes ./out
npm run lint
npm run typecheck
npm run format:check
```

## Content sources

The words follow `docs/store-listing-tide-lasso/listing.json` in the game repo, and every answer on
`/support` was looked up in the game's code (version 1.5.0). When a rule, a price page or a switch
changes there, change the answer here.

The pictures come from the game: the film and the four reef pictures are frames of recorded play, the
wide pictures are store captures, the key art and icons are the game's own files. `/img/*` is cached
for a year, so a changed picture needs a new file name.

`public/config/*` holds live settings of the game and `public/app-ads.txt` the ad networks. They are
not part of the pages.

## When 1.5.0 is live in the App Store

Set `iphoneOut` to `true` in `src/config/site.ts`. The iPhone line on Home, the iPhone part of
`/support`, the facts on `/press` and the structured data follow.

## Deploy

Render builds the live site from the branch `codex/shorepop-web-release` on every push. The branch is
set in Render; `render.yaml` still names `main`. A push to `main` deploys the purchase verifier, not
the site. CI runs only for `main` and for pull requests to it, so run the checks above before a push.
Custom domains: `shorepop.com` and `www.shorepop.com`.
