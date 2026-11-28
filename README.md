# AzamTVMax Smart Hub preview feed

Public Samsung Smart Hub JSON generated from AzamTV MAX's Home Trending catalogue.
No app source, account sessions, media URLs, or playback licensing data is published.

- Feed: `https://shipella.github.io/azamtvmax-preview/feed.json`
- Source catalogue: https://web.azamtvmax.com/Home
- Owner: Shipella Studios

`generate.cjs` reads public CMS metadata and writes at most ten validated, non-playable
detail-page tiles. Artwork remains on Azam's image service; internet access is required.
The hourly workflow retains the last successful feed when upstream requests fail.
GitHub schedules can be delayed; freshness is not guaranteed to the minute.

Run with Node 22: `node generate.cjs`. The app itself never sends account or playback
information to this site. Preview selection still requires normal in-app sign-in
and subscription checks before playback.

Independent client integration; not affiliated with Azam or Samsung. Titles,
artwork, and trademarks belong to their respective owners. No third-party reuse
license is granted by hosting this feed.
