# Sellora design direction

## Kind

The page is a software page: `site-kind` and `page-type` are both `software`. The product is an AI shopping assistant for people and a sales agent for stores.

## The pass

The ground, type, and layout come from the skill's first pass. The founder later set the primary color to orange and asked for Vazirmatn on Persian pages.

- Palette: cool grey ground with an orange primary. Ground `#eef0f3`, surface `#e2e5ea`, ink `#0b0c0e`, accent `#e4570c`, action `#c43b09`. The founder set the primary to orange. Persian pages use Vazirmatn. English pages use Geist, with Vazirmatn as the fallback.
- Why it fits buying and selling: a cool, near-white ground reads like catalog paper, and orange marks only the next step for the buyer or the store.
- Radius: `round`, because the product is consumer-facing.
- Type: Geist for English, Vazirmatn for Persian, Geist Mono for monospace.
- Hero: `centred`. Navigation `nav-centre`. Footer `footer-dark`. Close `close-type`. Button `pill`. Mark `arc`.
- One live effect: `gradient-mesh` in the hero window, with `speed` zero and seed 11, so the ground is drawn once and held.
- Card grounds, the same family and still: `painterly-landscape` with `drift` zero and seeds 21, 34, and 55, only on the three steps of the sources section.
- One moment: `line-carries-colour` on the stores section, with `from` set to `base`. The pass seed is `94090fbc`. The page has seven sections, so one moment is enough.
- The skill's own light ground (`sage`) is only a token beside the palette. The page primary is orange, and purple or lilac is not in the page's own colors.

`bg-band` and `bg-mist` were not applied. Those two classes center the content and break the section box and the frame fill. The dark rhythm is only the stores section and the footer.

## Proposal versus approval

The hero, effect, and moment are proposals from this pass. The founder set the primary color to orange and the Persian type to Vazirmatn. The hero, effect, and moment are still unconfirmed. No user count, revenue, score, review, customer logo, or sum of money was invented. Price is not approved. There is no street address, phone number, or registration number. A contact address, if one is needed later, stays on `hello@sellora.example` and is not printed on the page.

## Pages that exist

English and Persian home, features, pricing (three plan names and no amount), business, about, contact, privacy and terms drafts, login and register, and the shells for chat, discover, saved, settings, the store view, and admin. State details are in `mvp-screens.md`.

The primary action everywhere it is allowed: "Start a conversation", which goes to register. The secondary action: "See the product", which goes to the conversation section on the same page.

## Gate

Checked address: `http://localhost:3000/en`.

```
GATE: ERROR (consistency.mjs could not walk 1440, 390)
```

The Chrome renderer died while walking the page (`Inspector.detached` with reason `Render process gone`) and the CDP socket closed with code 1006. The skill's rounds are still open (0 of 3, because an error did not count as a round). No FAIL from the page was recorded, because the 1440 and 390 widths were not walked.

A second check of only those two widths also stopped unfinished with `CDP socket closed`. A plain headless load sees the page, and the routes return 200. This is a Chrome environment error, not a design rejection. `share.jpg` was not produced.
