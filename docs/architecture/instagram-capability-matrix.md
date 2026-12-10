# Instagram capability matrix

Public Meta documentation reviewed: 2026-12-10.

This matrix is based on the public Instagram Platform documentation as of that date and has to be read again before any implementation. Meta changes this API. Phase 00 makes no call to Meta, and the Instagram HTTP routes are `501`.

Sources seen on that date:

- [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Instagram Public Content Access](https://developers.facebook.com/docs/features-reference/instagram-public-content-access/)
- [IG Hashtag Search](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-hashtag-search/)
- [IG Hashtag Recent Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-hashtag/recent-media)
- [IG Hashtag Top Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-hashtag/top-media)

The OAuth path and the token-exchange endpoint name were not confirmed in this review and are not invented here.

An unlimited Reel search and a global catalog search are not free APIs. Official Hashtag Search is not an unlimited product-discovery API either.

## Statuses

`supported` means the product direction is allowed. `limited` means it is allowed only inside the constraint written here. `unsupported` means Sellora does not build it. No row, including `supported`, is implemented in phase 00.

| Capability | Status | Constraint |
| --- | --- | --- |
| Content a business voluntarily gives to Sellora | supported | The direction is allowed. Upload and storage are not built. |
| The official Meta API for a connected professional account, with an approved permission | limited | Only that account's data, after App Review where Advanced Access is required. The overview documents three layouts: Instagram API with Unified Login, Instagram API with Instagram Login, and Instagram API with Facebook Login. Standard Access is for accounts that have a role on the app itself. A customer account outside that role needs Advanced Access, App Review, and Business Verification when required. |
| Media that belongs to the same connected account, from the official API | limited | The overview describes publishing, insights, and messaging for a professional account. Sellora does not call it. The exact permission for each endpoint has to be read again from that day's reference. |
| A Reel URL that the user or the business submits | limited | Only that submitted URL. This is not permission to crawl Instagram or to turn a link into a catalog search. URL intake is not built. |
| A public page a search engine has indexed | limited | This is not a Meta API. Permission, attribution, and the source's own terms are required separately. Not built. |
| A data source that has a license contract | limited | Not allowed without a contract. Not built. |
| Product tagging as described in the overview table | limited | That same table marks it supported for Unified Login and Facebook Login, and not supported for Instagram Login. It is not enough for Sellora product discovery and is not implemented until the documentation is confirmed again. |
| Hashtag Search as an unlimited Reel or product search | unsupported | The API is not unlimited. |
| Using official Hashtag Search for public shopping discovery | unsupported | Outside the documented allowed usage. See below. |
| A global Reel catalog search | unsupported | This review did not confirm such a free API as a product-discovery capability, and it is outside Sellora's scope. |
| Scraping, bypassing login, bypassing CAPTCHA, bypassing anti-bot controls | unsupported | Outside the product scope. |

## What Hashtag Search is and is not

The 2026-12-10 documentation has these constraints:

- The overview table marks it Supported on Unified Login and Facebook Login, and Not supported on Instagram Login.
- The required feature is `Instagram Public Content Access`, and it needs App Review before live data. The feature page also mentions Business Verification and a possible extra contract.
- The permission named for these routes is `instagram_basic`. If a Page role is granted through Business Manager, one of `ads_management`, `business_management`, or `pages_read_engagement` is also required.
- Meta's written allowed usage for this feature is limited to the business's own hashtag campaign, public sentiment around the brand, identifying a contest participant, customer support, understanding an audience, and aggregate analysis. Discovering products from other stores is not on that list.
- `GET /ig_hashtag_search` returns the identifier of one hashtag. Documented cap: 30 unique hashtags in 7 days. A sensitive hashtag returns a generic error.
- `GET /<IG_HASHTAG_ID>/recent_media` returns public photos and videos, only from about the last 24 hours, with no ads, at most 50 items per page, and without a `username` field.
- `GET /<IG_HASHTAG_ID>/top_media` is the popular media for that hashtag. The page from that date says that from 16 February 2027 the cap is 200 results and that it includes Reels alongside photos and carousels. That change does not create a free Reel search.
- The `media_url` warning says the field is omitted for some videos and Reels whose owner has disabled download. That warning does not mean Sellora has a Reel search API.

Product consequence: Hashtag Search is not recorded as a product-discovery engine or as a global Reel search. If a connected business later wants to see its own campaign hashtag, that is a separate request and still depends on App Review, allowed usage, and reading the documentation again.

## App Review dependency

Every official capability that serves a customer's professional account depends on App Review for Advanced Access. A delay or a rejection from Meta does not turn a `limited` capability into something that can be used. Until that approval, the implementation must not be replaced with a scrape.
