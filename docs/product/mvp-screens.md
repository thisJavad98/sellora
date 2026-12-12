# First-version screens

Every route exists for `en` (left to right) and `fa` (right to left). The home page is rendered as HTML on the server.

## Marketing

| Route | What it is | What it is not |
| --- | --- | --- |
| `/` home | Dark shop-window hero, ask-to-match steps, a discounts section of public offers under the market median, short shops strip, questions. Closet stand-ins keep an unknown price | Fake counts, an invented price, a customer logo |
| `/features` | The same visual system, shorter | A made-up metric |
| `/pricing` | Three names: personal, store, company. The amount is settled with a pilot and is not priced yet | Any amount |
| `/business` | Catalog, knowledge, conversations, leads | A widget snippet that works |
| `/about` | A description of the product | An address or a registration number |
| `/contact` | A labeled form. Submit is not wired and shows an error or a sentence that it is disconnected | A fake success message |
| `/privacy` and `/terms` | Drafts, labeled as drafts | Final legal text |
| `/login` and `/register` | A labeled form and a field error. The API is not connected | A fake account |

## Product shell

Every shell has state controls: loading, empty, error. Chat, settings, and the queues also have one sample state.

| Route | Default state | Not built |
| --- | --- | --- |
| `/chat` | One user turn, one assistant turn, two cards. One has a source link and the other has an unknown price. The interface says a live reply is not connected | A response stream, an API connection |
| `/discover` | Empty | A real product list |
| `/saved` | Empty | A real save |
| `/settings` | A sample form. Save is not connected | An account and preferences that persist on the server |
| `/business/overview` | An empty sentence plus a queue of four zeros: catalog, knowledge, conversations, leads | A chart and a real number |
| `/admin` | The same queue shape, with zeros | Admin data |

The shells use the agreed color variables. The light and dark switch lives only inside the shell and stays in `localStorage` under the key `sellora-theme`. That key does not change the palette on a marketing page.

## Still not built

A live response stream, a widget embed, a connected shop catalog, and a Reel import. The discounts section does read public shop prices.
