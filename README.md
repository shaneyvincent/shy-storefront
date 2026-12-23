# SHY · Independent storefront

[Explore SHY](https://s-h-y.com/) · [Instagram](https://www.instagram.com/im_s_h_y/) · [X](https://x.com/im_s_h_y) · [Email](mailto:shy@s-h-y.com) · [Brand directory](https://s-h-y.com/links)

SHY brings wearable art, prints, toys, music and software into one catalog. The December 2026 catalog review counted 76 art listings and four apps. A visitor can browse by format, select a shirt size or go directly to an app demo.

## Apps

| Experience | Product page | Engineering |
| --- | --- | --- |
| Recognize a saved login offline | [KeyBoom](https://s-h-y.com/keyboom) | [Account review and demo](https://github.com/shaneyvincent/keyboom) |
| Move files over USB | [Drop!sh](https://s-h-y.com/dropish) | [Transfer receipts](https://github.com/shaneyvincent/dropish) |
| Cue and loop local songs | [Music Rack](https://s-h-y.com/musicrack) | [Java tests and measurements](https://github.com/shaneyvincent/musicrack) |
| Identify music and edit tags | [Playlist Plunderer](https://playlistplunderer.com/) | [Desktop releases](https://github.com/shaneyvincent/Playlist-Plunderer-2.0) |

## Source tour

- [Markup](index.html) and [styles](shop.css) organize the storefront and app cards. [Motion](shy-motion.js) and [music](music.js) handle the interactive presentation.
- [Catalog](catalog.js), [shop](shop.js) and [store](store.js) connect product selections to size-dependent prices and cart actions. Size controls include price labels for assistive technology.
- [APK source attribution](apk-source.js) distinguishes Instagram, GitHub and storefront referrals. It limits link changes to same-origin APK downloads and supports a 30-minute attribution window. A tagged link alone cannot establish an installation.
- [Social campaign](https://github.com/shaneyvincent/shy-social) connects content planning to product pages.

This front-end selection omits the full media library, order administration, server routes and payment configuration. Use the live site for a complete walkthrough.
