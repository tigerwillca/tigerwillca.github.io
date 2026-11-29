# OpenSea banner spec used here

Checked 29 Nov 2026. Two different OpenSea surfaces exist. This folder follows the **collection page header**, because that is the banner on a collection overview.

Collection page header, Creator FAQ, updated over a week before this note:

https://support.opensea.io/en/articles/8867028-creator-faq

- Formats: JPG, PNG, GIF, SVG, MP4
- Aspect: **8:3** desktop, **16:9** mobile
- Video: resolution **>1080p**, length **<30s** recommended
- Max file size: **50MB**

The upload API matches that split (`hero_desktop` / `hero_mobile`), accepts `image/gif` and `video/mp4`, and caps files at 50MB:

https://docs.opensea.io/reference/upload_collection_page_media

A different spec covers **Drops** banners (12:5, about 2500×1042, 10s silent MP4 under 4MB):

https://docs.opensea.io/docs/drops-faq

William should confirm which editor he is in. This export is the collection-page header, not the Drops banner.

## What was exported

Drawn at 6400×2400 and scaled once.

| File | Role | Size |
| --- | --- | --- |
| `banner.mp4` / `banner.webm` | Desktop 3200×1200 (8:3, height 1200, so above 1080) | 7.7s, 77 frames, 10 fps |
| `banner.gif` | Same frames at 1600×600 so the GIF stays under 50MB | 8:3 |
| `still.png` | Frame 0, 3200×1200 | Phoenix already centered |
| `still-peak.png` | Frame 38, the 77 seat, for review | Not the upload still |
| `banner-mobile.*` | Center 16:9 crop, 2134×1200, GIF scaled to 1280×720 | Same loop |

`full/` is the whole shot. `phoenix-only/` drops the seaplane, arc, coil, and racer.

Nothing here was uploaded.
