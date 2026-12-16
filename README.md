# Copy Trader Platform — client demo

An independent, multi-broker copy-trading comparison site: one leaderboard ranking traders from
eToro, Bybit, OKX, Bitget and Binance (moomoo as sign-up / learn only), with drawdown, win rate and
risk next to every gain. Users sign up on the trader's platform through an affiliate link and copy there.

**All trader data is sample data.** Affiliate buttons are placeholders until real links are approved.

## Run

```sh
npm install
npm run dev        # local dev server
npm test           # unit tests (filtering, sorting, chart series)
npm run build      # typecheck + production build into dist/
```

## Layout

| Path | What it holds |
| --- | --- |
| `src/data/platforms.ts` | Platform list. Set `affiliateUrl` to make a sign-up button open a real link instead of the demo toast. Set `copyTrading: false` for sign-up-only platforms. |
| `src/data/sampleTraders.ts` | The 12 fictional traders. |
| `src/data/source.ts` | `TraderSource` interface, plus `combineSources` (one failing source shows a warning instead of blanking the page). |
| `src/data/axon.ts` | Axon Markets connector: fetches `/api/rating/{widgetId}` page by page and maps it to traders. |
| `src/data/config.ts` | Chooses the data source from environment variables. Sample data only unless Axon is switched on. |
| `src/data/content.ts` | Competitor landscape and benchmark copy. |
| `src/lib/` | Pure logic: filtering and sorting, formatting, equity curves (real `curves` if supplied, otherwise a seeded illustrative walk). |
| `src/components/` | UI sections. |

## Axon agent (real Axon figures)

```sh
npm run axon
```

Opens Axon's ratings page in Chrome, reads the trader data the page receives and saves it to `public/data/axon.json`. The site then shows those traders in place of the Axon samples. No file means sample data.

- If Axon asks for a login, sign in yourself in the window that opens. The session stays in `~/.copy-trading/axon-profile`; the agent never sees the password.
- **Using your own Chrome instead:** open the ratings page, open DevTools > Network, reload, scroll to the bottom, click the download icon ("Export HAR"), then run `npm run axon:import`. It reads the newest `.har` in Downloads. Delete the file afterwards.
- A failed run leaves the previous file alone. The site warns when the file is over 2 days old.
- `public/data/axon.json` is git-ignored, so neither `git push` nor `vercel --prod` publishes it. Get Axon's agreement before changing that.

moomoo traders are dummy data.

## Axon Markets live data (API token)

The connector needs a token **from Axon Markets** (ask their partner / IB team for API access and permission to display the data).

1. `cp .env.example .env.local`
2. In `.env.local`, set `VITE_AXON_ENABLED=true` and `AXON_TOKEN=<token from Axon>`.
3. `npm run dev`. The browser calls `/axon/...`; the dev server forwards it to Axon and adds the token, so the token never reaches the browser.
4. Compare a few traders against Axon's own widget. If percentages are 100× too big or too small, flip `VITE_AXON_PERCENT_SCALE` between `ratio` and `percent`.

Without a token, the page still loads and shows a "couldn't be loaded" notice for Axon.

**Production:** `npm run build` makes a static site with no server, so the `/axon` forwarding only exists in `dev` and `preview`. Hosting live data needs a small server-side function that does the same forwarding, or a job that fetches Axon's data into a JSON file. Don't put the token in a `VITE_` variable: those are bundled into the public page.

Axon doesn't publish win rate, copier count, minimum copy or trade count; those show as "—". Its risk score is estimated from max drawdown (1 point per 5%) and labelled as estimated.

## Before going live

- Data access and affiliate terms from each platform.
- Confirm each platform may serve Singapore retail users (and offer leveraged / derivatives copy trading to them) before listing it, and review copy against MAS rules on financial advice and advertising.
- Turn the remaining "sample" wording in the leaderboard copy and disclosure into live wording.
