# Sports discovery and competition imagery

The football stadium hero is unchanged. The public catalog now uses each competition's configured sport (returned as `sportCode` and `sportName`), not guesses from its name. Sport filtering runs on the server before pagination. Unconfigured competitions receive a neutral trophy illustration. Arm wrestling is included in the sport catalog with a dedicated `ARM_WRESTLING_TABLE` resource and editable organizer-defined rules.

## Enable the optional feeds locally

The integrations are off by default. Put credentials only in the backend runtime environment or the untracked root `.env`, never in a `VITE_*` variable:

```dotenv
THESPORTSDB_ENABLED=true
THESPORTSDB_API_KEY=123
GNEWS_ENABLED=true
GNEWS_API_KEY=your-own-gnews-key
SPORTS_CONTENT_REFRESH_INTERVAL=PT6H
```

`123` is TheSportsDB's documented public development key. Obtain a GNews key from your own account; this project does not register accounts, acquire trials, or subscribe to paid plans. Restart the backend after changing environment variables. Flyway applies V20 on startup. The first refresh begins about 10 seconds after startup. Public pages show a friendly empty state until data is available. The UI always links news to the original publisher and international events to TheSportsDB; it never offers platform registration for external events.

If using Compose, its existing `env_file: .env` supplies the keys to the backend. Rebuild/restart the backend and frontend to pick up the new code and migration. The existing localhost:3000 container does not automatically reflect source edits.

## Free-tier and image rights

Reviewed 11 December 2026:

- [TheSportsDB documentation](https://api.thesportsdb.com/documentation): V1 development key `123`, 30 requests/minute, limited free results (including one next event per league). League lookup and next-event endpoints are used; no premium/V2 endpoint is called.
- [TheSportsDB terms](https://api.thesportsdb.com/docs_terms_of_use.php): free development/testing use; commercial deployments require suitable rights/subscription. Local caching is permitted. Unknown artwork licences must not be used publicly; API access does not grant third-party image rights.
- [GNews pricing](https://gnews.io/pricing) and [terms](https://gnews.io/legal/terms-of-service): free usage is limited to permitted personal, academic, evaluation/non-commercial uses; commercial usage needs a suitable agreement. The free plan lists 100 requests/day, up to 10 results/request, and a 12-hour delay. The integration requests six short headlines/descriptions, never full article content.

Do not assume a backend proxy removes a provider's licensing restrictions. The `prod` profile disables feeds unless `SPORTS_CONTENT_PUBLIC_USE_PERMITTED=true`; set that only after checking the intended deployment against current provider/data/image terms. Use the production profile for public deployments. No paid dependency is introduced or enabled by this application.

### External photographs, banners and thumbnails

Provider artwork is displayed only when its **exact URL** has a reviewed entry in an image-rights manifest. Otherwise cards use a relevant local sport image, or a neutral sports illustration when no sport is supplied (including general news). This deliberately avoids treating an API image URL as a licence.

The bundled `src/main/resources/discovery-image-rights.json` is empty. To enable cleared provider images, supply a JSON file and set `SPORTS_CONTENT_IMAGE_RIGHTS=file:/absolute/path/to/rights.json`, for example:

```json
[
  {
    "url": "https://images.example.org/cleared-image.jpg",
    "creator": "Photographer name",
    "sourceUrl": "https://example.org/photo-and-rights",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "changes": "Displayed in a cropped card"
  }
]
```

Record actual permission and attribution, including any restrictions on cropping/commercial use. The example is not a grant of rights. Restart after changing the manifest. Removing an entry prevents that image from being returned, even from previously cached responses. The interface shows image credits and licence/source links for approved provider artwork. Local Wikimedia photos have exact creator/licence/source details in `frontend/public/images/sports/credits.json` and accessible Photo credits disclosures on both public pages. Resized WebP derivatives retain their stated licences; image licences do not relicense application code. Photographs illustrate disciplines and do not imply endorsement or platform affiliation.

## Caching and performance

- `GET /api/public/discovery/sports` and `/api/public/discovery/news?language=en|fr|ar` read the database cache only. No visitor causes an upstream API call, including on a cache miss.
- A scheduler checks once per minute. Each feed refreshes at most once every six hours (the configurable interval cannot reduce that floor). PostgreSQL stores payloads and atomically claims refresh windows, preventing request multiplication across replicas or restarts. Claims reserve the six-hour window before fetching; crashes cannot reset the budget.
- Default maximum usage: 12 GNews requests/day (three languages × four refreshes); 32 TheSportsDB requests/day (four league lookups plus four next-event requests × four refreshes). At most 11 provider calls are made in a refresh pass. `THESPORTSDB_LEAGUE_IDS` is limited to four numeric, unique IDs. Provider free-tier coverage can return fewer or no events.
- Provider clients use three-second connection and five-second read timeouts, without redirects. A failed refresh retains data for at most 24 hours. Rate-limit responses back off for at least 24 hours and honour longer `Retry-After` values. No immediate HTTP retries occur.
- Successful empty responses replace old data. Started/past events are removed on read, even during an outage. Unavailable, delayed and cached content have explicit UI states. Errors expose neither keys nor upstream URLs.
- Browser queries defer until the sections approach the viewport, cache for five minutes, and do not refetch on window focus. Images use lazy loading and fixed aspect ratios; broken external images fall back locally and then to a neutral illustration. The existing reduced-motion support applies to all animations.
- If a frontend CSP is added by your hosting platform, allow HTTPS images only from the hosts actually approved in your manifest. The backend JSON CSP does not grant image rights or require weakening other application policies.

## Verification

Backend tests cover mapping, unsafe URLs, duplicate/stale news, future event filtering, approved artwork, quota backoff, missing credentials, public-use gating, bounded stale caches and refresh claims. PostgreSQL integration tests exercise migration and concurrent cache claims in disposable containers. Frontend tests cover sport filtering/pagination, hosted links, empty/error states, provider links and image fallbacks.
